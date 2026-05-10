import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listByKindergarten = query({
  args: { kindergartenId: v.id("kindergartens") },
  handler: async (ctx, { kindergartenId }) => {
    const kids = await ctx.db
      .query("children")
      .withIndex("by_kg_status", (q) =>
        q.eq("kindergartenId", kindergartenId).eq("status", "active"),
      )
      .collect();
    return kids.map((c) => ({
      id: c._id,
      name: c.firstName + (c.lastName ? " " + c.lastName : ""),
      age: c.age,
      gender: c.gender,
      color: c.color,
      avatar: c.avatar,
    }));
  },
});

export const create = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    schoolYearId: v.id("schoolYears"),
    firstName: v.string(),
    lastName: v.optional(v.string()),
    age: v.number(),
    gender: v.union(v.literal("m"), v.literal("f")),
    color: v.string(),
    avatar: v.string(),
    interests: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("children", {
      ...args,
      interests: args.interests ?? [],
      status: "active",
    });
  },
});

export const update = mutation({
  args: {
    childId: v.id("children"),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    age: v.optional(v.number()),
    color: v.optional(v.string()),
    avatar: v.optional(v.string()),
    interests: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("inactive"),
        v.literal("graduated"),
        v.literal("retained"),
      ),
    ),
  },
  handler: async (ctx, { childId, ...patch }) => {
    await ctx.db.patch(childId, patch);
  },
});

export const remove = mutation({
  args: { childId: v.id("children") },
  handler: async (ctx, { childId }) => {
    await ctx.db.patch(childId, { status: "inactive" });
  },
});
