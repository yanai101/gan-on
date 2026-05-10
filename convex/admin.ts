import { v } from "convex/values";
import { mutation, query, MutationCtx, QueryCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { getActiveTeacherId } from "./_session";

const PLAN_CREDITS = { free: 30, pro: 500, advanced: 3000 } as const;

function computeNextResetAt(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

async function requireSuperUser(ctx: QueryCtx | MutationCtx) {
  const id = await getActiveTeacherId(ctx);
  if (!id) throw new Error("לא מחובר");
  const t = await ctx.db.get(id);
  if (!t?.isSuperUser) throw new Error("הרשאת אדמין נדרשת");
  return { teacherId: id, teacher: t };
}

function randomPassword(len = 8): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

// ---------- queries ----------

export const listAllUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireSuperUser(ctx);
    const teachers = await ctx.db.query("teachers").collect();
    const out: Array<{
      teacherId: Id<"teachers">;
      kindergartenId: Id<"kindergartens"> | null;
      kgName: string | null;
      firstName: string;
      lastName?: string;
      email: string;
      plan: "free" | "pro" | "advanced";
      monthlyCredits: number;
      creditsUsedThisMonth: number;
      isSuperUser: boolean;
      lastPasswordReset?: number;
    }> = [];
    for (const t of teachers) {
      const kg = await ctx.db
        .query("kindergartens")
        .withIndex("by_owner", (q) => q.eq("ownerTeacherId", t._id))
        .first();
      const plan = (t.plan as "free" | "pro" | "advanced") ?? "free";
      out.push({
        teacherId: t._id,
        kindergartenId: kg?._id ?? null,
        kgName: kg?.name ?? null,
        firstName: t.firstName,
        lastName: t.lastName,
        email: t.email,
        plan,
        monthlyCredits: t.monthlyCredits ?? PLAN_CREDITS[plan],
        creditsUsedThisMonth: t.creditsUsedThisMonth ?? 0,
        isSuperUser: !!t.isSuperUser,
        lastPasswordReset: t.lastPasswordReset,
      });
    }
    return out;
  },
});

export const listPromoCodes = query({
  args: {},
  handler: async (ctx) => {
    await requireSuperUser(ctx);
    const rows = await ctx.db.query("promoCodes").collect();
    const now = Date.now();
    return rows
      .map((r) => ({
        id: r._id,
        code: r.code,
        description: r.description,
        creditsAmount: r.creditsAmount,
        createdAt: r.createdAt,
        expiresAt: r.expiresAt,
        maxRedemptions: r.maxRedemptions,
        redemptionCount: r.redemptionCount,
        isActive: r.isActive,
        isExpired: !!r.expiresAt && r.expiresAt < now,
        isExhausted:
          r.maxRedemptions != null && r.redemptionCount >= r.maxRedemptions,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ---------- mutations: super-user ----------

export const grantCredits = mutation({
  args: { teacherId: v.id("teachers"), amount: v.number() },
  handler: async (ctx, { teacherId, amount }) => {
    await requireSuperUser(ctx);
    if (amount <= 0) throw new Error("הכמות חייבת להיות חיובית");
    const t = await ctx.db.get(teacherId);
    if (!t) throw new Error("גננת לא נמצאה");
    const plan = (t.plan as "free" | "pro" | "advanced") ?? "free";
    const monthly = (t.monthlyCredits ?? PLAN_CREDITS[plan]) + amount;
    await ctx.db.patch(teacherId, { monthlyCredits: monthly });
    return { ok: true, monthlyCredits: monthly };
  },
});

export const setPlan = mutation({
  args: {
    teacherId: v.id("teachers"),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("advanced")),
  },
  handler: async (ctx, { teacherId, plan }) => {
    await requireSuperUser(ctx);
    const t = await ctx.db.get(teacherId);
    if (!t) throw new Error("גננת לא נמצאה");
    await ctx.db.patch(teacherId, {
      plan,
      monthlyCredits: PLAN_CREDITS[plan],
      creditsUsedThisMonth: 0,
      creditsResetAt: computeNextResetAt(Date.now()),
    });
    return { ok: true };
  },
});

export const resetPassword = mutation({
  args: { teacherId: v.id("teachers") },
  handler: async (ctx, { teacherId }) => {
    await requireSuperUser(ctx);
    const t = await ctx.db.get(teacherId);
    if (!t) throw new Error("גננת לא נמצאה");
    const tempPassword = randomPassword(8);
    await ctx.db.patch(teacherId, {
      tempPassword,
      lastPasswordReset: Date.now(),
    });
    return { ok: true, tempPassword };
  },
});

export const setSuperUser = mutation({
  args: { teacherId: v.id("teachers"), isSuperUser: v.boolean() },
  handler: async (ctx, { teacherId, isSuperUser }) => {
    await requireSuperUser(ctx);
    const t = await ctx.db.get(teacherId);
    if (!t) throw new Error("גננת לא נמצאה");
    await ctx.db.patch(teacherId, { isSuperUser });
    return { ok: true };
  },
});

// Bootstrap: callable when no super user exists yet.
export const bootstrapSuperUser = mutation({
  args: {},
  handler: async (ctx) => {
    const teachers = await ctx.db.query("teachers").collect();
    const hasSuper = teachers.some((t) => t.isSuperUser);
    if (hasSuper) throw new Error("כבר קיים סופר־יוזר");
    const id = await getActiveTeacherId(ctx);
    if (!id) throw new Error("לא מחובר");
    await ctx.db.patch(id, { isSuperUser: true });
    return { ok: true, teacherId: id };
  },
});

export const deleteUser = mutation({
  args: { teacherId: v.id("teachers") },
  handler: async (ctx, { teacherId }) => {
    const { teacherId: activeId } = await requireSuperUser(ctx);
    if (activeId === teacherId) {
      throw new Error("לא ניתן למחוק את עצמך");
    }
    const t = await ctx.db.get(teacherId);
    if (!t) return { ok: true };

    // Cascade — find kgs owned, then nuke per-kg data.
    const kgs = await ctx.db
      .query("kindergartens")
      .withIndex("by_owner", (q) => q.eq("ownerTeacherId", teacherId))
      .collect();

    for (const kg of kgs) {
      // children + their mappings
      const children = await ctx.db
        .query("children")
        .withIndex("by_kg_year", (q) => q.eq("kindergartenId", kg._id))
        .take(1000);
      for (const c of children) {
        const childMaps = await ctx.db
          .query("mappingEntries")
          .withIndex("by_child_skill", (q) => q.eq("childId", c._id))
          .take(2000);
        for (const m of childMaps) await ctx.db.delete(m._id);
        const childNotes = await ctx.db
          .query("domainNotes")
          .withIndex("by_child_domain", (q) => q.eq("childId", c._id))
          .take(500);
        for (const n of childNotes) await ctx.db.delete(n._id);
        const childReports = await ctx.db
          .query("savedReports")
          .withIndex("by_child_date", (q) => q.eq("childId", c._id))
          .take(500);
        for (const r of childReports) await ctx.db.delete(r._id);
        await ctx.db.delete(c._id);
      }

      // tasks (and their results)
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_kg", (q) => q.eq("kindergartenId", kg._id))
        .take(2000);
      for (const tk of tasks) {
        const results = await ctx.db
          .query("taskResults")
          .withIndex("by_task", (q) => q.eq("taskId", tk._id))
          .take(500);
        for (const rs of results) await ctx.db.delete(rs._id);
        await ctx.db.delete(tk._id);
      }

      // groups + members + config
      const groups = await ctx.db
        .query("groups")
        .withIndex("by_kg", (q) => q.eq("kindergartenId", kg._id))
        .take(500);
      for (const g of groups) {
        const members = await ctx.db
          .query("groupMembers")
          .withIndex("by_group", (q) => q.eq("groupId", g._id))
          .take(500);
        for (const m of members) await ctx.db.delete(m._id);
        await ctx.db.delete(g._id);
      }
      const cfgs = await ctx.db
        .query("groupConfig")
        .withIndex("by_kg", (q) => q.eq("kindergartenId", kg._id))
        .take(50);
      for (const c of cfgs) await ctx.db.delete(c._id);

      // ai activities (legacy table) + reports (legacy)
      const ais = await ctx.db
        .query("aiActivities")
        .withIndex("by_kg", (q) => q.eq("kindergartenId", kg._id))
        .take(500);
      for (const a of ais) await ctx.db.delete(a._id);

      await ctx.db.delete(kg._id);
    }

    // teacher-scoped tables
    const favs = await ctx.db
      .query("favorites")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacherId))
      .take(2000);
    for (const f of favs) await ctx.db.delete(f._id);

    const usage = await ctx.db
      .query("aiUsage")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacherId))
      .take(2000);
    for (const u of usage) await ctx.db.delete(u._id);

    // promo redemptions for this teacher (no by_teacher index — small scan)
    const allRedemptions = await ctx.db.query("promoRedemptions").collect();
    for (const r of allRedemptions) {
      if (r.teacherId === teacherId) await ctx.db.delete(r._id);
    }

    await ctx.db.delete(teacherId);
    return { ok: true };
  },
});

// ---------- promo codes ----------

export const createPromoCode = mutation({
  args: {
    code: v.string(),
    description: v.optional(v.string()),
    creditsAmount: v.number(),
    expiresAt: v.optional(v.number()),
    maxRedemptions: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { teacherId } = await requireSuperUser(ctx);
    const code = args.code.trim().toUpperCase();
    if (!code) throw new Error("קוד ריק");
    if (args.creditsAmount <= 0) throw new Error("הכמות חייבת להיות חיובית");
    const existing = await ctx.db
      .query("promoCodes")
      .withIndex("by_code", (q) => q.eq("code", code))
      .first();
    if (existing) throw new Error("קוד כבר קיים");
    const id = await ctx.db.insert("promoCodes", {
      code,
      description: args.description?.trim() || undefined,
      creditsAmount: args.creditsAmount,
      createdByTeacherId: teacherId,
      createdAt: Date.now(),
      expiresAt: args.expiresAt,
      maxRedemptions: args.maxRedemptions,
      redemptionCount: 0,
      isActive: true,
    });
    return { ok: true, promoId: id };
  },
});

export const togglePromoCode = mutation({
  args: { promoId: v.id("promoCodes"), isActive: v.boolean() },
  handler: async (ctx, { promoId, isActive }) => {
    await requireSuperUser(ctx);
    await ctx.db.patch(promoId, { isActive });
    return { ok: true };
  },
});

export const deletePromoCode = mutation({
  args: { promoId: v.id("promoCodes") },
  handler: async (ctx, { promoId }) => {
    await requireSuperUser(ctx);
    // also clean up redemptions for tidiness
    const reds = await ctx.db
      .query("promoRedemptions")
      .withIndex("by_promo", (q) => q.eq("promoId", promoId))
      .take(2000);
    for (const r of reds) await ctx.db.delete(r._id);
    await ctx.db.delete(promoId);
    return { ok: true };
  },
});

export const redeemPromoCode = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const teacherId = await getActiveTeacherId(ctx);
    if (!teacherId) {
      return { ok: false as const, error: "NO_USER" as const };
    }
    const upper = code.trim().toUpperCase();
    if (!upper) return { ok: false as const, error: "NOT_FOUND" as const };

    const promo = await ctx.db
      .query("promoCodes")
      .withIndex("by_code", (q) => q.eq("code", upper))
      .first();
    if (!promo) return { ok: false as const, error: "NOT_FOUND" as const };
    if (!promo.isActive) return { ok: false as const, error: "INACTIVE" as const };
    if (promo.expiresAt && promo.expiresAt < Date.now()) {
      return { ok: false as const, error: "EXPIRED" as const };
    }
    if (
      promo.maxRedemptions != null &&
      promo.redemptionCount >= promo.maxRedemptions
    ) {
      return { ok: false as const, error: "EXHAUSTED" as const };
    }

    const already = await ctx.db
      .query("promoRedemptions")
      .withIndex("by_teacher_promo", (q) =>
        q.eq("teacherId", teacherId).eq("promoId", promo._id),
      )
      .first();
    if (already) {
      return { ok: false as const, error: "ALREADY_REDEEMED" as const };
    }

    const t = await ctx.db.get(teacherId);
    if (!t) return { ok: false as const, error: "NO_USER" as const };
    const plan = (t.plan as "free" | "pro" | "advanced") ?? "free";
    const newMonthly =
      (t.monthlyCredits ?? PLAN_CREDITS[plan]) + promo.creditsAmount;
    await ctx.db.patch(teacherId, { monthlyCredits: newMonthly });

    await ctx.db.patch(promo._id, {
      redemptionCount: promo.redemptionCount + 1,
    });
    await ctx.db.insert("promoRedemptions", {
      promoId: promo._id,
      teacherId,
      creditsGranted: promo.creditsAmount,
      redeemedAt: Date.now(),
    });

    return {
      ok: true as const,
      granted: promo.creditsAmount,
      monthlyCredits: newMonthly,
    };
  },
});
