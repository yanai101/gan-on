import { v } from "convex/values";
import { mutation, query, MutationCtx, QueryCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { getActiveTeacherId, getActiveKindergarten } from "./_session";

// ---------- constants (kept in sync with src/ai/credits/config.ts) ----------

const PLAN_CREDITS = { free: 30, pro: 500, advanced: 3000 } as const;

const ACTION_COSTS = {
  "activity.simple": 1,
  "activity.personalized": 2,
  "activity.long": 3,
  "report.ai": 5,
} as const;

const MODEL_MULTIPLIERS = {
  "gpt-4o-mini": 1,
  "gpt-4.1-mini": 3,
  "gpt-4o": 3,
} as const;

type Plan = keyof typeof PLAN_CREDITS;
type AiAction = keyof typeof ACTION_COSTS;
type Model = keyof typeof MODEL_MULTIPLIERS;

const RATE_LIMIT_WINDOW_MS = 2 * 60_000;
const RATE_LIMIT_MAX = 10;

// ---------- helpers ----------

function computeNextResetAt(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

function pickModel(advanced?: boolean): Model {
  return advanced ? "gpt-4o" : "gpt-4o-mini";
}

function calculateCost(args: {
  action: AiAction;
  model: Model;
  kidsCount?: number;
  durationMinutes?: number;
}): number {
  let resolved: AiAction = args.action;
  // Activity-only upgrades — never apply to non-activity actions like reports.
  if (args.action.startsWith("activity.")) {
    if ((args.kidsCount ?? 0) >= 1 && args.action === "activity.simple") {
      resolved = "activity.personalized";
    }
    if ((args.durationMinutes ?? 0) >= 30) {
      resolved = "activity.long";
    }
  }
  return ACTION_COSTS[resolved] * MODEL_MULTIPLIERS[args.model];
}

async function getDemoTeacherId(
  ctx: QueryCtx | MutationCtx,
): Promise<Id<"teachers"> | null> {
  return getActiveTeacherId(ctx);
}

async function getDemoKindergartenId(
  ctx: QueryCtx | MutationCtx,
): Promise<Id<"kindergartens"> | null> {
  const kg = await getActiveKindergarten(ctx);
  return kg ? (kg._id as Id<"kindergartens">) : null;
}

interface CreditFields {
  plan: Plan;
  monthlyCredits: number;
  creditsUsedThisMonth: number;
  creditsResetAt: number;
}

function profileFromTeacher(t: Doc<"teachers">, now: number): CreditFields {
  const plan: Plan = (t.plan as Plan) ?? "free";
  return {
    plan,
    monthlyCredits: t.monthlyCredits ?? PLAN_CREDITS[plan],
    creditsUsedThisMonth: t.creditsUsedThisMonth ?? 0,
    creditsResetAt: t.creditsResetAt ?? computeNextResetAt(now),
  };
}

async function ensureAndResetProfile(
  ctx: MutationCtx,
  teacherId: Id<"teachers">,
): Promise<CreditFields> {
  const t = await ctx.db.get(teacherId);
  if (!t) throw new Error("teacher not found");
  const now = Date.now();
  const initial = profileFromTeacher(t, now);

  const needsInit =
    t.plan == null ||
    t.monthlyCredits == null ||
    t.creditsUsedThisMonth == null ||
    t.creditsResetAt == null;

  const isResetDue = now >= initial.creditsResetAt;

  if (!needsInit && !isResetDue) return initial;

  const next: CreditFields = isResetDue
    ? {
        plan: initial.plan,
        monthlyCredits: PLAN_CREDITS[initial.plan],
        creditsUsedThisMonth: 0,
        creditsResetAt: computeNextResetAt(now),
      }
    : initial;

  await ctx.db.patch(teacherId, next);
  return next;
}

// ---------- public API ----------

export const consume = mutation({
  args: {
    action: v.union(
      v.literal("activity.simple"),
      v.literal("activity.personalized"),
      v.literal("activity.long"),
      v.literal("report.ai"),
    ),
    route: v.string(),
    kidsCount: v.optional(v.number()),
    durationMinutes: v.optional(v.number()),
    advanced: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) {
      return { ok: false as const, error: "NO_USER" as const };
    }
    const kindergartenId = await getDemoKindergartenId(ctx);

    const profile = await ensureAndResetProfile(ctx, teacherId);

    // Soft rate limit — index range scan, capped at maxRequests + 1
    const windowStart = Date.now() - RATE_LIMIT_WINDOW_MS;
    const recent = await ctx.db
      .query("aiUsage")
      .withIndex("by_teacher_date", (q) =>
        q.eq("teacherId", teacherId).gte("createdAt", windowStart),
      )
      .take(RATE_LIMIT_MAX + 1);
    if (recent.length >= RATE_LIMIT_MAX) {
      return {
        ok: false as const,
        error: "RATE_LIMITED" as const,
        remaining: Math.max(0, profile.monthlyCredits - profile.creditsUsedThisMonth),
      };
    }

    const model = pickModel(args.advanced);
    const required = calculateCost({
      action: args.action,
      model,
      kidsCount: args.kidsCount,
      durationMinutes: args.durationMinutes,
    });

    const remaining = profile.monthlyCredits - profile.creditsUsedThisMonth;
    if (remaining < required) {
      return {
        ok: false as const,
        error: "NO_CREDITS" as const,
        remaining: Math.max(0, remaining),
      };
    }

    const newUsed = profile.creditsUsedThisMonth + required;
    await ctx.db.patch(teacherId, { creditsUsedThisMonth: newUsed });

    await ctx.db.insert("aiUsage", {
      teacherId,
      kindergartenId: kindergartenId ?? undefined,
      action: args.action,
      route: args.route,
      model,
      creditsUsed: required,
      createdAt: Date.now(),
    });

    return {
      ok: true as const,
      creditsUsed: required,
      remaining: profile.monthlyCredits - newUsed,
      model,
    };
  },
});

export const getCreditStatus = query({
  args: {},
  handler: async (ctx) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) return null;
    const t = await ctx.db.get(teacherId);
    if (!t) return null;
    const now = Date.now();
    const p = profileFromTeacher(t, now);
    const isResetDue = now >= p.creditsResetAt;

    // Reflect the upcoming reset in the read without writing:
    const used = isResetDue ? 0 : p.creditsUsedThisMonth;
    const monthly = isResetDue ? PLAN_CREDITS[p.plan] : p.monthlyCredits;
    const resetAt = isResetDue ? computeNextResetAt(now) : p.creditsResetAt;

    return {
      plan: p.plan,
      monthlyCredits: monthly,
      creditsUsedThisMonth: used,
      remaining: Math.max(0, monthly - used),
      creditsResetAt: resetAt,
    };
  },
});

export const getDailyUsage = query({
  args: {},
  handler: async (ctx) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) {
      return { generationsToday: 0, creditsToday: 0, topAction: null as string | null };
    }
    const since = Date.now() - 24 * 60 * 60_000;
    const rows = await ctx.db
      .query("aiUsage")
      .withIndex("by_teacher_date", (q) =>
        q.eq("teacherId", teacherId).gte("createdAt", since),
      )
      .take(1000);

    const counts: Record<string, number> = {};
    let credits = 0;
    for (const r of rows) {
      credits += r.creditsUsed;
      counts[r.action] = (counts[r.action] ?? 0) + 1;
    }
    const topAction =
      Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    return {
      generationsToday: rows.length,
      creditsToday: credits,
      topAction,
    };
  },
});

export const getMonthlyUsage = query({
  args: {},
  handler: async (ctx) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) {
      return { totalGenerations: 0, totalCredits: 0, byDay: [] as Array<{ date: string; credits: number }> };
    }
    const since = Date.now() - 31 * 24 * 60 * 60_000;
    const rows = await ctx.db
      .query("aiUsage")
      .withIndex("by_teacher_date", (q) =>
        q.eq("teacherId", teacherId).gte("createdAt", since),
      )
      .take(5000);

    const byDay: Record<string, number> = {};
    let total = 0;
    for (const r of rows) {
      total += r.creditsUsed;
      const day = new Date(r.createdAt).toISOString().slice(0, 10);
      byDay[day] = (byDay[day] ?? 0) + r.creditsUsed;
    }

    return {
      totalGenerations: rows.length,
      totalCredits: total,
      byDay: Object.entries(byDay)
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([date, credits]) => ({ date, credits })),
    };
  },
});
