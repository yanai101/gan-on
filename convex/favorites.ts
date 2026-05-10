import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getActiveTeacherId } from "./_session";

async function getDemoTeacherId(ctx: any) {
  return getActiveTeacherId(ctx);
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) return [];
    const rows = await ctx.db
      .query("favorites")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacherId as any))
      .collect();
    return rows.map((r) => r.taskKey);
  },
});

export const toggle = mutation({
  args: { taskKey: v.string() },
  handler: async (ctx, { taskKey }) => {
    const teacherId = await getDemoTeacherId(ctx);
    if (!teacherId) throw new Error("no teacher context");
    const existing = await ctx.db
      .query("favorites")
      .withIndex("by_teacher_key", (q) =>
        q.eq("teacherId", teacherId as any).eq("taskKey", taskKey),
      )
      .unique();
    if (existing) {
      await ctx.db.delete(existing._id);
      return { favorited: false };
    }
    await ctx.db.insert("favorites", { teacherId: teacherId as any, taskKey });
    return { favorited: true };
  },
});
