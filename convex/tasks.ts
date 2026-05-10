import { mutation, query, MutationCtx, QueryCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { v } from "convex/values";

import { getActiveTeacherId } from "./_session";
async function getDemoTeacherId(
  ctx: QueryCtx | MutationCtx,
): Promise<Id<"teachers"> | null> {
  return getActiveTeacherId(ctx);
}

// Ownership check that tolerates legacy rows. Tasks created before
// `ownerTeacherId` was set on insert (early AI-saved + manual rows) have
// `ownerTeacherId == null`. In single-tenant demo mode, a kg match is
// equivalent to ownership: the kg's owner IS the demo teacher.
async function ownsTask(
  ctx: MutationCtx,
  task: { ownerTeacherId?: Id<"teachers">; kindergartenId?: Id<"kindergartens"> },
  teacherId: Id<"teachers">,
): Promise<boolean> {
  if (task.ownerTeacherId === teacherId) return true;
  if (task.ownerTeacherId) return false;
  if (!task.kindergartenId) return false;
  const kg = await ctx.db.get(task.kindergartenId);
  return !!kg && kg.ownerTeacherId === teacherId;
}

export const list = query({
  args: { kindergartenId: v.optional(v.id("kindergartens")) },
  handler: async (ctx, { kindergartenId }) => {
    const all = await ctx.db.query("tasks").collect();
    const domains = await ctx.db.query("domains").collect();
    const domainName: Record<string, string> = {};
    for (const d of domains) domainName[d._id] = d.name;

    const visible = all.filter(
      (t) =>
        t.visibility === "public" ||
        (kindergartenId && t.kindergartenId === kindergartenId),
    );

    // Resolve creator names only for public tasks (one fetch per unique teacher)
    const creatorIds = new Set<string>();
    for (const t of visible) {
      if (t.visibility === "public" && t.ownerTeacherId) {
        creatorIds.add(t.ownerTeacherId as unknown as string);
      }
    }
    const creatorName: Record<string, string> = {};
    for (const id of creatorIds) {
      const teacher = await ctx.db.get(id as Id<"teachers">);
      if (teacher) {
        creatorName[id] =
          [teacher.firstName, teacher.lastName].filter(Boolean).join(" ").trim() ||
          teacher.email;
      }
    }

    return visible.map((t) => {
      const isMine = !!kindergartenId && t.kindergartenId === kindergartenId;
      const creator =
        t.visibility === "public" && !isMine && t.ownerTeacherId
          ? creatorName[t.ownerTeacherId as unknown as string]
          : undefined;
      return {
        id: t._id,
        title: t.title,
        domain: domainName[t.domainId] ?? "",
        subdomain: t.subdomain ?? "",
        level: t.level,
        age: t.age,
        duration: t.duration,
        type: t.type,
        physical: t.physical,
        materials: t.materials,
        description: t.description,
        tags: t.tags,
        visibility: t.visibility,
        isMine,
        creatorName: creator,
        creditRewarded: t.creditRewarded ?? false,
        taskMode: t.taskMode,
        mappingSkill: t.mappingSkill,
        mappingStageCount: t.mappingStageCount,
        mappingStages: t.mappingStages,
      };
    });
  },
});

export const create = mutation({
  args: {
    kindergartenId: v.optional(v.id("kindergartens")),
    title: v.string(),
    domainSlug: v.string(),
    subdomain: v.optional(v.string()),
    level: v.number(),
    age: v.number(),
    duration: v.number(),
    type: v.union(
      v.literal("individual"),
      v.literal("small_group"),
      v.literal("circle"),
      v.literal("transition"),
    ),
    physical: v.boolean(),
    materials: v.array(v.string()),
    description: v.string(),
    tags: v.array(v.string()),
    visibility: v.optional(
      v.union(
        v.literal("private"),
        v.literal("kg"),
        v.literal("public"),
      ),
    ),
    taskMode: v.optional(v.union(v.literal("regular"), v.literal("mapping"))),
    mappingSkill: v.optional(v.string()),
    mappingStageCount: v.optional(v.number()),
    mappingStages: v.optional(v.array(v.object({
      id: v.string(),
      order: v.number(),
      title: v.string(),
      description: v.string(),
      successCriteria: v.optional(v.string()),
      exampleObservation: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const domain = await ctx.db
      .query("domains")
      .withIndex("by_slug", (q) => q.eq("slug", args.domainSlug))
      .unique();
    if (!domain) throw new Error("domain not found");

    const teacherId = await getDemoTeacherId(ctx);
    const visibility = args.visibility ?? "kg";

    const taskId = await ctx.db.insert("tasks", {
      kindergartenId: args.kindergartenId,
      ownerTeacherId: teacherId ?? undefined,
      title: args.title,
      domainId: domain._id,
      subdomain: args.subdomain,
      level: args.level,
      age: args.age,
      duration: args.duration,
      type: args.type,
      physical: args.physical,
      materials: args.materials,
      description: args.description,
      tags: args.tags,
      visibility,
      status: "published",
      taskMode: args.taskMode,
      mappingSkill: args.mappingSkill,
      mappingStageCount: args.mappingStageCount,
      mappingStages: args.mappingStages,
    });

    // Reward: publishing a public task refunds 1 credit (capped at 0)
    let creditRefunded = false;
    if (visibility === "public" && teacherId) {
      const t = await ctx.db.get(teacherId);
      if (t) {
        const used = t.creditsUsedThisMonth ?? 0;
        const next = Math.max(0, used - 1);
        if (next !== used) {
          await ctx.db.patch(teacherId, { creditsUsedThisMonth: next });
          creditRefunded = true;
        }
      }
    }

    if (creditRefunded) {
      await ctx.db.patch(taskId, { creditRewarded: true });
    }

    return { taskId, creditRefunded };
  },
});

export const update = mutation({
  args: {
    taskId: v.id("tasks"),
    title: v.string(),
    domainSlug: v.string(),
    subdomain: v.optional(v.string()),
    level: v.number(),
    age: v.number(),
    duration: v.number(),
    type: v.union(
      v.literal("individual"),
      v.literal("small_group"),
      v.literal("circle"),
      v.literal("transition"),
    ),
    physical: v.boolean(),
    materials: v.array(v.string()),
    description: v.string(),
    tags: v.array(v.string()),
    visibility: v.optional(
      v.union(
        v.literal("private"),
        v.literal("kg"),
        v.literal("public"),
      ),
    ),
    taskMode: v.optional(v.union(v.literal("regular"), v.literal("mapping"))),
    mappingSkill: v.optional(v.string()),
    mappingStageCount: v.optional(v.number()),
    mappingStages: v.optional(v.array(v.object({
      id: v.string(),
      order: v.number(),
      title: v.string(),
      description: v.string(),
      successCriteria: v.optional(v.string()),
      exampleObservation: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) throw new Error("no teacher context");
    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("משימה לא נמצאה");
    if (!(await ownsTask(ctx, task, teacherId))) {
      throw new Error("רק יוצרת המשימה יכולה לערוך אותה");
    }
    const domain = await ctx.db
      .query("domains")
      .withIndex("by_slug", (q) => q.eq("slug", args.domainSlug))
      .unique();
    if (!domain) throw new Error("domain not found");

    const newVisibility = args.visibility ?? task.visibility;
    const wasPublic = task.visibility === "public" && task.creditRewarded === true;
    const becomesPublic = newVisibility === "public";

    let creditRefunded = false;
    let creditCharged = false;
    let creditRewarded = task.creditRewarded ?? false;

    // kg/private → public: try to refund (mirrors create)
    if (!wasPublic && becomesPublic) {
      const t = await ctx.db.get(teacherId);
      if (t) {
        const used = t.creditsUsedThisMonth ?? 0;
        const next = Math.max(0, used - 1);
        if (next !== used) {
          await ctx.db.patch(teacherId, { creditsUsedThisMonth: next });
          creditRefunded = true;
          creditRewarded = true;
        }
      }
    }

    // public(rewarded) → kg/private: charge back the reward (mirrors remove)
    if (wasPublic && !becomesPublic) {
      const t = await ctx.db.get(teacherId);
      if (t) {
        const used = t.creditsUsedThisMonth ?? 0;
        const monthly = t.monthlyCredits ?? 0;
        const next = monthly > 0 ? Math.min(monthly, used + 1) : used + 1;
        if (next !== used) {
          await ctx.db.patch(teacherId, { creditsUsedThisMonth: next });
          creditCharged = true;
        }
      }
      creditRewarded = false;
    }

    await ctx.db.patch(args.taskId, {
      title: args.title,
      domainId: domain._id,
      subdomain: args.subdomain,
      level: args.level,
      age: args.age,
      duration: args.duration,
      type: args.type,
      physical: args.physical,
      materials: args.materials,
      description: args.description,
      tags: args.tags,
      visibility: newVisibility,
      creditRewarded,
      taskMode: args.taskMode,
      mappingSkill: args.mappingSkill,
      mappingStageCount: args.mappingStageCount,
      mappingStages: args.mappingStages,
      // Backfill the owner so legacy AI/manual rows become first-class.
      ...(task.ownerTeacherId ? {} : { ownerTeacherId: teacherId }),
    });

    return { ok: true, creditRefunded, creditCharged };
  },
});

export const remove = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, { taskId }) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) throw new Error("no teacher context");
    const task = await ctx.db.get(taskId);
    if (!task) throw new Error("משימה לא נמצאה");
    if (!(await ownsTask(ctx, task, teacherId))) {
      throw new Error("רק יוצרת המשימה יכולה למחוק אותה");
    }

    // Reverse the +1 reward when removing a previously-rewarded public task.
    let creditCharged = false;
    if (task.creditRewarded) {
      const t = await ctx.db.get(teacherId);
      if (t) {
        const used = t.creditsUsedThisMonth ?? 0;
        const monthly = t.monthlyCredits ?? 0;
        // Cap at monthlyCredits so we never push usage past the cap.
        const next = monthly > 0 ? Math.min(monthly, used + 1) : used + 1;
        if (next !== used) {
          await ctx.db.patch(teacherId, { creditsUsedThisMonth: next });
          creditCharged = true;
        }
      }
    }

    await ctx.db.delete(taskId);
    return { ok: true, creditCharged };
  },
});

export const recordResult = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    taskId: v.id("tasks"),
    childId: v.id("children"),
    groupId: v.optional(v.id("groups")),
    result: v.union(v.literal(1), v.literal(2), v.literal(3)),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("taskResults", {
      ...args,
      performedAt: Date.now(),
    });
  },
});
