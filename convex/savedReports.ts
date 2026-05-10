import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { getActiveTeacherId, getActiveKindergarten } from "./_session";

const reportBody = v.object({
  summary: v.string(),
  strengths: v.string(),
  inProcess: v.string(),
  recommendations: v.string(),
  messageToParents: v.optional(v.string()),
});

const perDomainBucket = v.array(
  v.object({
    name: v.string(),
    acquired: v.array(v.string()),
    process: v.array(v.string()),
    difficulty: v.array(v.string()),
  }),
);

export const save = mutation({
  args: {
    childId: v.id("children"),
    type: v.union(v.literal("professional"), v.literal("parents")),
    kind: v.union(v.literal("basic"), v.literal("ai")),
    body: reportBody,
    perDomain: perDomainBucket,
  },
  handler: async (ctx, args) => {
    const teacherId = await getActiveTeacherId(ctx);
    const kg = await getActiveKindergarten(ctx);
    if (!teacherId || !kg) throw new Error("no teacher/kg context");
    const id = await ctx.db.insert("savedReports", {
      kindergartenId: kg._id,
      childId: args.childId,
      teacherId,
      type: args.type,
      kind: args.kind,
      body: args.body,
      perDomain: args.perDomain,
      createdAt: Date.now(),
    });
    return { reportId: id };
  },
});

export const listForChild = query({
  args: { childId: v.id("children") },
  handler: async (ctx, { childId }) => {
    const rows = await ctx.db
      .query("savedReports")
      .withIndex("by_child_date", (q) => q.eq("childId", childId))
      .order("desc")
      .take(50);
    return rows.map((r) => ({
      id: r._id,
      childId: r.childId,
      type: r.type,
      kind: r.kind,
      body: r.body,
      perDomain: r.perDomain,
      createdAt: r.createdAt,
    }));
  },
});

export const update = mutation({
  args: {
    reportId: v.id("savedReports"),
    body: reportBody,
  },
  handler: async (ctx, { reportId, body }) => {
    const teacherId = await getActiveTeacherId(ctx);
    const r = await ctx.db.get(reportId);
    if (!r) throw new Error("דוח לא נמצא");
    if (r.teacherId !== teacherId) {
      throw new Error("רק יוצרת הדוח יכולה לערוך");
    }
    await ctx.db.patch(reportId, { body });
    return { ok: true };
  },
});

export const remove = mutation({
  args: { reportId: v.id("savedReports") },
  handler: async (ctx, { reportId }) => {
    const teacherId = await getActiveTeacherId(ctx);
    const r = await ctx.db.get(reportId);
    if (!r) return { ok: true };
    if (r.teacherId !== teacherId) {
      throw new Error("רק יוצרת הדוח יכולה למחוק");
    }
    await ctx.db.delete(reportId);
    return { ok: true };
  },
});
