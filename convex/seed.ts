import { mutation } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import {
  SEED_KINDERGARTEN,
  SEED_CHILDREN,
  SEED_DOMAINS,
  SEED_INITIAL_MAPPINGS,
  SEED_TASKS,
} from "./seedData";

// Idempotent: returns existing demo kindergarten if already seeded.
export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    // 1. Domains + skills (global)
    const domainBySlug: Record<string, Id<"domains">> = {};
    for (let i = 0; i < SEED_DOMAINS.length; i++) {
      const d = SEED_DOMAINS[i];
      const existing = await ctx.db
        .query("domains")
        .withIndex("by_slug", (q) => q.eq("slug", d.slug))
        .unique();
      let domainId: Id<"domains">;
      if (existing) {
        domainId = existing._id;
      } else {
        domainId = await ctx.db.insert("domains", {
          slug: d.slug,
          name: d.name,
          icon: d.icon,
          color: d.color,
          bg: d.bg,
          order: i,
        });
      }
      domainBySlug[d.slug] = domainId;

      // Aggregate skill name -> ages[]
      const skillAges: Record<string, number[]> = {};
      for (const ageStr of Object.keys(d.skills)) {
        const age = Number(ageStr);
        for (const skillName of (d.skills as any)[age] as string[]) {
          if (!skillAges[skillName]) skillAges[skillName] = [];
          if (!skillAges[skillName].includes(age)) skillAges[skillName].push(age);
        }
      }
      let skillOrder = 0;
      for (const [name, ages] of Object.entries(skillAges)) {
        const existingSkill = await ctx.db
          .query("skills")
          .withIndex("by_domain_name", (q) =>
            q.eq("domainId", domainId).eq("name", name),
          )
          .unique();
        if (!existingSkill) {
          await ctx.db.insert("skills", {
            domainId,
            name,
            ages,
            order: skillOrder++,
          });
        } else {
          // Sync ages if they changed in seedData
          await ctx.db.patch(existingSkill._id, {
            ages,
          });
          skillOrder++;
        }
      }
    }

    // 2. Demo teacher
    let teacher = await ctx.db
      .query("teachers")
      .withIndex("by_email", (q) => q.eq("email", SEED_KINDERGARTEN.teacherEmail))
      .unique();
    let teacherId: Id<"teachers">;
    if (teacher) {
      teacherId = teacher._id;
    } else {
      teacherId = await ctx.db.insert("teachers", {
        email: SEED_KINDERGARTEN.teacherEmail,
        firstName: SEED_KINDERGARTEN.teacher,
        isSuperUser: true,
      });
    }

    // 3. Kindergarten
    const existingKg = await ctx.db
      .query("kindergartens")
      .withIndex("by_owner", (q) => q.eq("ownerTeacherId", teacherId))
      .first();
    let kindergartenId: Id<"kindergartens">;
    if (existingKg) {
      kindergartenId = existingKg._id;
    } else {
      kindergartenId = await ctx.db.insert("kindergartens", {
        name: SEED_KINDERGARTEN.name,
        type: "mixed",
        estimatedChildren: SEED_CHILDREN.length,
        ownerTeacherId: teacherId,
        preferences: {
          preferredGroupSize: 6,
          remindersEnabled: true,
          aiEnabled: true,
          aiTone: "professional",
          showAiReasons: true,
          activeDomainIds: Object.values(domainBySlug),
        },
      });
    }
    if (!teacher || teacher.activeKindergartenId !== kindergartenId) {
      await ctx.db.patch(teacherId, { activeKindergartenId: kindergartenId });
    }

    // 4. School year
    let schoolYear = await ctx.db
      .query("schoolYears")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kindergartenId))
      .first();
    let schoolYearId: Id<"schoolYears">;
    if (schoolYear) {
      schoolYearId = schoolYear._id;
    } else {
      schoolYearId = await ctx.db.insert("schoolYears", {
        kindergartenId,
        name: SEED_KINDERGARTEN.yearStart,
        startDate: "2024-09-01",
        endDate: "2025-08-31",
        status: "active",
      });
    }

    // 5. Children — only seed if empty for this kg
    const existingChildren = await ctx.db
      .query("children")
      .withIndex("by_kg_year", (q) =>
        q.eq("kindergartenId", kindergartenId).eq("schoolYearId", schoolYearId),
      )
      .collect();

    const childByExtId: Record<number, Id<"children">> = {};
    if (existingChildren.length === 0) {
      for (const c of SEED_CHILDREN) {
        const id = await ctx.db.insert("children", {
          kindergartenId,
          schoolYearId,
          firstName: c.name,
          age: c.age,
          gender: c.gender,
          color: c.color,
          avatar: c.avatar,
          interests: [],
          status: "active",
        });
        childByExtId[c.extId] = id;
      }

      // 6. Initial mappings
      const now = Date.now();
      for (const [extIdStr, byDomain] of Object.entries(SEED_INITIAL_MAPPINGS)) {
        const childId = childByExtId[Number(extIdStr)];
        if (!childId) continue;
        for (const [slug, skillsMap] of Object.entries(byDomain)) {
          const domainId = domainBySlug[slug];
          if (!domainId) continue;
          for (const [skillName, rating] of Object.entries(skillsMap)) {
            const skill = await ctx.db
              .query("skills")
              .withIndex("by_domain_name", (q) =>
                q.eq("domainId", domainId).eq("name", skillName),
              )
              .unique();
            if (!skill) continue;
            await ctx.db.insert("mappingEntries", {
              kindergartenId,
              childId,
              domainId,
              skillId: skill._id,
              rating: rating as 1 | 2 | 3,
              source: "direct_mapping",
              recordedAt: now,
            });
          }
        }
      }
    }

    // 7. Tasks (global bank: kindergartenId = undefined => visible everywhere)
    const existingTasks = await ctx.db.query("tasks").take(1);
    if (existingTasks.length === 0) {
      for (const t of SEED_TASKS) {
        const domainId = domainBySlug[t.domainSlug];
        if (!domainId) continue;
        await ctx.db.insert("tasks", {
          title: t.title,
          domainId,
          subdomain: t.subdomain,
          level: t.level,
          age: t.age,
          duration: t.duration,
          type: t.type,
          physical: t.physical,
          materials: t.materials,
          description: t.description,
          tags: t.tags,
          visibility: "public",
          status: "published",
        });
      }
    }

    // 8. Default group config
    const existingGroupCfg = await ctx.db
      .query("groupConfig")
      .withIndex("by_kg", (q) => q.eq("kindergartenId", kindergartenId))
      .unique();
    if (!existingGroupCfg) {
      await ctx.db.insert("groupConfig", {
        kindergartenId,
        maxSize: 6,
        assignments: {},
        dismissed: {},
      });
    }

    return { kindergartenId, teacherId, schoolYearId };
  },
});
