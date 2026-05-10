import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const update = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    name: v.optional(v.string()),
    teacherName: v.optional(v.string()),
    schoolYearName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const kg = await ctx.db.get(args.kindergartenId);
    if (!kg) throw new Error("Kindergarten not found");

    if (args.name !== undefined) {
      await ctx.db.patch(args.kindergartenId, { name: args.name });
    }

    if (args.teacherName !== undefined) {
      await ctx.db.patch(kg.ownerTeacherId, { firstName: args.teacherName });
    }

    if (args.schoolYearName !== undefined) {
      const schoolYear = await ctx.db
        .query("schoolYears")
        .withIndex("by_kg", (q) => q.eq("kindergartenId", args.kindergartenId))
        .filter((q) => q.eq(q.field("status"), "active"))
        .first();
      
      if (schoolYear) {
        await ctx.db.patch(schoolYear._id, { name: args.schoolYearName });
      }
    }
  },
});

export const toggleHiddenSkill = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    skillId: v.id("skills"),
    hide: v.boolean(),
  },
  handler: async (ctx, args) => {
    const kg = await ctx.db.get(args.kindergartenId);
    if (!kg) throw new Error("Kindergarten not found");

    let hiddenSkillIds = kg.preferences.hiddenSkillIds || [];
    
    if (args.hide) {
      if (!hiddenSkillIds.includes(args.skillId)) {
        hiddenSkillIds.push(args.skillId);
      }
    } else {
      hiddenSkillIds = hiddenSkillIds.filter((id) => id !== args.skillId);
    }

    await ctx.db.patch(args.kindergartenId, {
      preferences: {
        ...kg.preferences,
        hiddenSkillIds,
      },
    });
  },
});

export const updateSkillAges = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    skillId: v.id("skills"),
    ages: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    const kg = await ctx.db.get(args.kindergartenId);
    if (!kg) throw new Error("Kindergarten not found");

    const customSkillAges = kg.preferences.customSkillAges || {};
    customSkillAges[args.skillId] = args.ages;

    await ctx.db.patch(args.kindergartenId, {
      preferences: {
        ...kg.preferences,
        customSkillAges,
      },
    });
  },
});
