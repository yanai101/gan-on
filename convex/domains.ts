import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Returns domains with skills grouped by age, matching the legacy
// `Domain { id, name, icon, color, bg, skills: { age: string[] } }` shape
// the React app already consumes.
export const listWithSkills = query({
  args: {
    kindergartenId: v.optional(v.id("kindergartens")),
    includeHidden: v.optional(v.boolean()),
  },
  handler: async (ctx, { kindergartenId, includeHidden }) => {
    let hiddenSkillIds = new Set<string>();
    let customSkillAges: Record<string, number[]> = {};
    
    if (kindergartenId) {
      const kg = await ctx.db.get(kindergartenId);
      if (kg?.preferences?.hiddenSkillIds) {
        hiddenSkillIds = new Set(kg.preferences.hiddenSkillIds.map(id => typeof id === 'string' ? id : (id as any).toString()));
      }
      if (kg?.preferences?.customSkillAges) {
        customSkillAges = kg.preferences.customSkillAges;
      }
    }

    const domains = await ctx.db.query("domains").collect();
    domains.sort((a, b) => a.order - b.order);

    const result = [];
    for (const d of domains) {
      let skills = await ctx.db
        .query("skills")
        .withIndex("by_domain", (q) => q.eq("domainId", d._id))
        .collect();

      // Only include template skills or skills specifically for this kindergarten
      skills = skills.filter(s => 
        (s.kindergartenId === undefined || s.kindergartenId === kindergartenId) &&
        (includeHidden || !hiddenSkillIds.has(s._id.toString()))
      );

      skills.sort((a, b) => a.order - b.order);

      const skillsByAge: Record<number, string[]> = { 3: [], 4: [], 5: [] };
      for (const s of skills) {
        const agesToUse = customSkillAges[s._id.toString()] || s.ages;
        for (const age of agesToUse) {
          if (!skillsByAge[age]) skillsByAge[age] = [];
          skillsByAge[age].push(s.name);
        }
      }

      result.push({
        _id: d._id,
        id: d.slug,
        name: d.name,
        icon: d.icon,
        color: d.color,
        bg: d.bg,
        skills: skillsByAge,
        rawSkills: skills.map(s => ({ 
          id: s._id, 
          name: s.name, 
          isCustom: !!s.kindergartenId,
          isHidden: hiddenSkillIds.has(s._id.toString()),
          ages: customSkillAges[s._id.toString()] || s.ages
        })),
      });
    }
    return result;
  },
});
export const createDomain = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    icon: v.string(),
    color: v.string(),
    bg: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("domains", {
      ...args,
    });
  },
});

export const addSkill = mutation({
  args: {
    domainId: v.id("domains"),
    name: v.string(),
    ages: v.array(v.number()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("skills", {
      ...args,
    });
  },
});
