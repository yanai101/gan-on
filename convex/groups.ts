import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getConfig = query({
  args: { kindergartenId: v.id("kindergartens") },
  handler: async (ctx, { kindergartenId }) => {
    const cfg = await ctx.db
      .query("groupConfig")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kindergartenId))
      .unique();
    if (!cfg) {
      return { maxSize: 6, assignments: {}, dismissed: {} };
    }
    return {
      maxSize: cfg.maxSize,
      assignments: cfg.assignments ?? {},
      dismissed: cfg.dismissed ?? {},
    };
  },
});

export const setConfig = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    maxSize: v.optional(v.number()),
    assignments: v.optional(v.any()),
    dismissed: v.optional(v.any()),
  },
  handler: async (ctx, { kindergartenId, ...patch }) => {
    const existing = await ctx.db
      .query("groupConfig")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kindergartenId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, patch);
    } else {
      await ctx.db.insert("groupConfig", {
        kindergartenId,
        maxSize: patch.maxSize ?? 6,
        assignments: patch.assignments ?? {},
        dismissed: patch.dismissed ?? {},
      });
    }
  },
});

export const list = query({
  args: { kindergartenId: v.id("kindergartens") },
  handler: async (ctx, { kindergartenId }) => {
    const groups = await ctx.db
      .query("groups")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kindergartenId))
      .collect();
    return groups;
  },
});
