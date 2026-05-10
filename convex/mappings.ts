import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Returns flat arrays — Convex disallows non-ASCII object keys, so the
// client reshapes these into the legacy `Mapping` map.
export const getAll = query({
  args: { kindergartenId: v.id("kindergartens") },
  handler: async (ctx, { kindergartenId }) => {
    const children = await ctx.db
      .query("children")
      .withIndex("by_kg_status", (q) =>
        q.eq("kindergartenId", kindergartenId).eq("status", "active"),
      )
      .collect();

    const domains = await ctx.db.query("domains").collect();
    const domainSlugById: Record<string, string> = {};
    for (const d of domains) domainSlugById[d._id] = d.slug;

    const skills = await ctx.db.query("skills").collect();
    const skillById: Record<string, { name: string; domainId: Id<"domains"> }> = {};
    for (const s of skills) {
      skillById[s._id] = { name: s.name, domainId: s.domainId };
    }

    const ratings: Array<{
      childId: Id<"children">;
      domainSlug: string;
      skillName: string;
      rating: 1 | 2 | 3;
    }> = [];

    const skillNotes: Array<{
      childId: Id<"children">;
      domainSlug: string;
      skillName: string;
      note: string;
    }> = [];

    for (const c of children) {
      const entries = await ctx.db
        .query("mappingEntries")
        .withIndex("by_child_domain", (q) => q.eq("childId", c._id))
        .collect();
      
      const latestBySkill: Record<string, (typeof entries)[number]> = {};
      for (const e of entries) {
        const cur = latestBySkill[e.skillId];
        if (!cur || e.recordedAt > cur.recordedAt) latestBySkill[e.skillId] = e;
      }

      for (const e of Object.values(latestBySkill)) {
        const slug = domainSlugById[e.domainId];
        const info = skillById[e.skillId];
        if (!slug || !info) continue;
        
        ratings.push({
          childId: c._id,
          domainSlug: slug,
          skillName: info.name,
          rating: e.rating,
        });

        if (e.note) {
          skillNotes.push({
            childId: c._id,
            domainSlug: slug,
            skillName: info.name,
            note: e.note,
          });
        }
      }
    }

    const allNotes = await ctx.db.query("domainNotes").collect();
    const notes: Array<{
      childId: Id<"children">;
      domainSlug: string;
      note: string;
    }> = [];
    for (const n of allNotes) {
      const slug = domainSlugById[n.domainId];
      if (!slug) continue;
      notes.push({ childId: n.childId, domainSlug: slug, note: n.note });
    }

    return { ratings, notes, skillNotes };
  },
});

export const setRating = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    domainSlug: v.string(),
    skillName: v.string(),
    rating: v.union(v.literal(1), v.literal(2), v.literal(3), v.null()),
  },
  handler: async (ctx, args) => {
    const domain = await ctx.db
      .query("domains")
      .withIndex("by_slug", (q) => q.eq("slug", args.domainSlug))
      .unique();
    if (!domain) throw new Error("domain not found: " + args.domainSlug);

    const skill = await ctx.db
      .query("skills")
      .withIndex("by_domain_name", (q) =>
        q.eq("domainId", domain._id).eq("name", args.skillName),
      )
      .unique();
    if (!skill) throw new Error("skill not found: " + args.skillName);

    // If rating is null, we "reset" by deleting all entries for this child/skill
    if (args.rating === null) {
      const existing = await ctx.db
        .query("mappingEntries")
        .withIndex("by_child_domain", (q) => q.eq("childId", args.childId))
        .filter((q) => q.eq(q.field("skillId"), skill._id))
        .collect();
      for (const e of existing) {
        await ctx.db.delete(e._id);
      }
      return;
    }

    await ctx.db.insert("mappingEntries", {
      kindergartenId: args.kindergartenId,
      childId: args.childId,
      domainId: domain._id,
      skillId: skill._id,
      rating: args.rating,
      source: "direct_mapping",
      recordedAt: Date.now(),
    });
  },
});

export const setSkillNote = mutation({
  args: {
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    domainSlug: v.string(),
    skillName: v.string(),
    note: v.string(),
  },
  handler: async (ctx, args) => {
    const domain = await ctx.db
      .query("domains")
      .withIndex("by_slug", (q) => q.eq("slug", args.domainSlug))
      .unique();
    if (!domain) throw new Error("domain not found");

    const skill = await ctx.db
      .query("skills")
      .withIndex("by_domain_name", (q) =>
        q.eq("domainId", domain._id).eq("name", args.skillName),
      )
      .unique();
    if (!skill) throw new Error("skill not found");

    // Find the latest mapping entry to preserve the rating
    const latest = await ctx.db
      .query("mappingEntries")
      .withIndex("by_child_skill", (q) =>
        q.eq("childId", args.childId).eq("skillId", skill._id),
      )
      .order("desc")
      .first();

    if (latest) {
      await ctx.db.patch(latest._id, { note: args.note });
    } else {
      // If no entry exists, we create one with a default rating of 1? 
      // Or maybe just don't allow notes without ratings?
      // User says "save note", so let's allow it.
      await ctx.db.insert("mappingEntries", {
        kindergartenId: args.kindergartenId,
        childId: args.childId,
        domainId: domain._id,
        skillId: skill._id,
        rating: 1, // Default rating if none exists
        note: args.note,
        source: "direct_mapping",
        recordedAt: Date.now(),
      });
    }
  },
});

export const setNote = mutation({
  args: {
    childId: v.id("children"),
    domainSlug: v.string(),
    note: v.string(),
  },
  handler: async (ctx, { childId, domainSlug, note }) => {
    const domain = await ctx.db
      .query("domains")
      .withIndex("by_slug", (q) => q.eq("slug", domainSlug))
      .unique();
    if (!domain) throw new Error("domain not found: " + domainSlug);

    const existing = await ctx.db
      .query("domainNotes")
      .withIndex("by_child_domain", (q) =>
        q.eq("childId", childId).eq("domainId", domain._id),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { note, updatedAt: Date.now() });
    } else {
      await ctx.db.insert("domainNotes", {
        childId,
        domainId: domain._id,
        note,
        updatedAt: Date.now(),
      });
    }
  },
});
