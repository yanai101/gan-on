import { mutation, query } from "./_generated/server";
import { getActiveKindergarten } from "./_session";

// Owner email is read from a Convex env var so PII never lands in source.
// Set it once with: `npx convex env set OWNER_EMAIL <email>`
function ownerEmail(): string | null {
  const e = process.env.OWNER_EMAIL?.trim();
  return e && e.length > 0 ? e.toLowerCase() : null;
}

// Returns the demo kindergarten + active teacher.
// In multi-tenant phase, this will be replaced by getCurrentTeacher().
export const getDemoContext = query({
  args: {},
  handler: async (ctx) => {
    const kg =
      (await getActiveKindergarten(ctx)) ??
      (await ctx.db.query("kindergartens").first());
    if (!kg) return null;
    const teacher = await ctx.db.get(kg.ownerTeacherId);
    const schoolYear = await ctx.db
      .query("schoolYears")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kg._id))
      .first();
    return {
      kindergarten: kg,
      teacher,
      schoolYear,
    };
  },
});

// Idempotent migration for existing dev DBs: ensures the very first
// kindergarten's owner has the canonical owner email (from OWNER_EMAIL env)
// + super-user flag. No-ops when the env var isn't set.
// Safe to call on every app boot — it only patches when something differs.
export const ensureUserOne = mutation({
  args: {},
  handler: async (ctx) => {
    const target = ownerEmail();
    const kg = await ctx.db.query("kindergartens").first();
    if (!kg) return { ok: false, reason: "no kindergarten yet" };
    const owner = await ctx.db.get(kg.ownerTeacherId);
    if (!owner) return { ok: false, reason: "owner missing" };

    const patch: { email?: string; isSuperUser?: boolean } = {};
    if (target && owner.email.toLowerCase() !== target) {
      // Email is unique. If another row already holds it, move it out of
      // the way before we patch — defensive for the single-tenant demo.
      const conflict = await ctx.db
        .query("teachers")
        .withIndex("by_email", (q) => q.eq("email", target))
        .first();
      if (conflict && conflict._id !== owner._id) {
        const [local, domain] = target.split("@");
        await ctx.db.patch(conflict._id, {
          email: `${local}+old-${conflict._id.slice(-4)}@${domain}`,
        });
      }
      patch.email = target;
    }
    if (!owner.isSuperUser) patch.isSuperUser = true;

    if (Object.keys(patch).length === 0) return { ok: true, changed: false };
    await ctx.db.patch(owner._id, patch);
    return { ok: true, changed: true, patched: Object.keys(patch) };
  },
});
