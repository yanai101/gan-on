import { QueryCtx, MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// Returns the teacher to act as in single-tenant demo mode.
// Honors the `devSession` row when set (dev "switch user" feature),
// otherwise falls back to the first kindergarten's owner.
export async function getActiveTeacherId(
  ctx: QueryCtx | MutationCtx,
): Promise<Id<"teachers"> | null> {
  const session = await ctx.db
    .query("devSession")
    .withIndex("by_key", (q) => q.eq("key", "active"))
    .first();
  if (session) {
    const t = await ctx.db.get(session.activeTeacherId);
    if (t) return t._id as Id<"teachers">;
  }
  const kg = await ctx.db.query("kindergartens").first();
  return kg ? (kg.ownerTeacherId as Id<"teachers">) : null;
}

// First kindergarten owned by the currently-active teacher.
export async function getActiveKindergarten(ctx: QueryCtx | MutationCtx) {
  const teacherId = await getActiveTeacherId(ctx);
  if (!teacherId) return null;
  return await ctx.db
    .query("kindergartens")
    .withIndex("by_owner", (q) => q.eq("ownerTeacherId", teacherId))
    .first();
}
