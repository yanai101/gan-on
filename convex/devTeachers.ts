import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { getActiveTeacherId } from "./_session";

const EXTRA_TEACHERS: { email: string; firstName: string; kgName: string }[] = [
  { email: "dana.dev@ganon.local",  firstName: "דנה",     kgName: "גן הסביונים" },
  { email: "miri.dev@ganon.local",  firstName: "מירי",    kgName: "גן הרקפות" },
  { email: "shira.dev@ganon.local", firstName: "שירה",    kgName: "גן הזיתים" },
];

export const list = query({
  args: {},
  handler: async (ctx) => {
    const activeId = await getActiveTeacherId(ctx);
    const teachers = await ctx.db.query("teachers").collect();
    const out: Array<{
      teacherId: Id<"teachers">;
      kindergartenId: Id<"kindergartens"> | null;
      firstName: string;
      lastName?: string;
      email: string;
      kgName: string | null;
      isActive: boolean;
    }> = [];
    for (const t of teachers) {
      const kg = await ctx.db
        .query("kindergartens")
        .withIndex("by_owner", (q) => q.eq("ownerTeacherId", t._id))
        .first();
      out.push({
        teacherId: t._id,
        kindergartenId: kg?._id ?? null,
        firstName: t.firstName,
        lastName: t.lastName,
        email: t.email,
        kgName: kg?.name ?? null,
        isActive: t._id === activeId,
      });
    }
    return out;
  },
});

export const seedExtras = mutation({
  args: {},
  handler: async (ctx) => {
    // Need at least one domain for the kg preferences shape; reuse existing.
    const domains = await ctx.db.query("domains").collect();
    const domainIds = domains.map((d) => d._id);

    let created = 0;
    for (const spec of EXTRA_TEACHERS) {
      const existing = await ctx.db
        .query("teachers")
        .withIndex("by_email", (q) => q.eq("email", spec.email))
        .unique();
      if (existing) continue;

      const teacherId = await ctx.db.insert("teachers", {
        email: spec.email,
        firstName: spec.firstName,
      });
      const kgId = await ctx.db.insert("kindergartens", {
        name: spec.kgName,
        type: "mixed",
        estimatedChildren: 0,
        ownerTeacherId: teacherId,
        preferences: {
          preferredGroupSize: 6,
          remindersEnabled: true,
          aiEnabled: true,
          aiTone: "professional",
          showAiReasons: true,
          activeDomainIds: domainIds,
        },
      });
      await ctx.db.patch(teacherId, { activeKindergartenId: kgId });
      created++;
    }
    return { created };
  },
});

export const setActive = mutation({
  args: { teacherId: v.id("teachers") },
  handler: async (ctx, { teacherId }) => {
    const teacher = await ctx.db.get(teacherId);
    if (!teacher) throw new Error("teacher not found");

    const existing = await ctx.db
      .query("devSession")
      .withIndex("by_key", (q) => q.eq("key", "active"))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { activeTeacherId: teacherId });
    } else {
      await ctx.db.insert("devSession", { key: "active", activeTeacherId: teacherId });
    }
    return { ok: true };
  },
});
