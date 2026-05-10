import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  teachers: defineTable({
    authUserId: v.optional(v.string()),
    email: v.string(),
    firstName: v.string(),
    lastName: v.optional(v.string()),
    activeKindergartenId: v.optional(v.id("kindergartens")),
    plan: v.optional(
      v.union(v.literal("free"), v.literal("pro"), v.literal("advanced")),
    ),
    monthlyCredits: v.optional(v.number()),
    creditsUsedThisMonth: v.optional(v.number()),
    creditsResetAt: v.optional(v.number()),
    isSuperUser: v.optional(v.boolean()),
    tempPassword: v.optional(v.string()),
    lastPasswordReset: v.optional(v.number()),
  })
    .index("by_authUserId", ["authUserId"])
    .index("by_email", ["email"]),

  kindergartens: defineTable({
    name: v.string(),
    type: v.union(v.literal("pre_k"), v.literal("k"), v.literal("mixed")),
    estimatedChildren: v.number(),
    ownerTeacherId: v.id("teachers"),
    preferences: v.object({
      preferredGroupSize: v.number(),
      remindersEnabled: v.boolean(),
      aiEnabled: v.boolean(),
      aiTone: v.union(
        v.literal("professional"),
        v.literal("soft"),
        v.literal("short"),
      ),
      showAiReasons: v.boolean(),
      activeDomainIds: v.array(v.id("domains")),
      hiddenSkillIds: v.optional(v.array(v.id("skills"))),
      customSkillAges: v.optional(v.any()),
    }),
  }).index("by_owner", ["ownerTeacherId"]),

  schoolYears: defineTable({
    kindergartenId: v.id("kindergartens"),
    name: v.string(),
    startDate: v.string(),
    endDate: v.string(),
    status: v.union(v.literal("active"), v.literal("archived")),
  }).index("by_kg", ["kindergartenId"]),

  domains: defineTable({
    slug: v.string(),
    name: v.string(),
    icon: v.string(),
    color: v.string(),
    bg: v.string(),
    order: v.number(),
  }).index("by_slug", ["slug"]),

  skills: defineTable({
    kindergartenId: v.optional(v.id("kindergartens")),
    domainId: v.id("domains"),
    name: v.string(),
    ages: v.array(v.number()),
    order: v.number(),
  })
    .index("by_domain", ["domainId"])
    .index("by_domain_name", ["domainId", "name"])
    .index("by_kg", ["kindergartenId"]),

  children: defineTable({
    kindergartenId: v.id("kindergartens"),
    schoolYearId: v.id("schoolYears"),
    firstName: v.string(),
    lastName: v.optional(v.string()),
    birthDate: v.optional(v.string()),
    age: v.number(),
    gender: v.union(v.literal("m"), v.literal("f")),
    color: v.string(),
    avatar: v.string(),
    interests: v.array(v.string()),
    notes: v.optional(v.string()),
    sensitivities: v.optional(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("graduated"),
      v.literal("retained"),
    ),
  })
    .index("by_kg_year", ["kindergartenId", "schoolYearId"])
    .index("by_kg_status", ["kindergartenId", "status"]),

  mappingEntries: defineTable({
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    domainId: v.id("domains"),
    skillId: v.id("skills"),
    rating: v.union(v.literal(1), v.literal(2), v.literal(3)),
    note: v.optional(v.string()),
    source: v.union(
      v.literal("direct_mapping"),
      v.literal("task_result"),
      v.literal("quick_map"),
    ),
    taskResultId: v.optional(v.id("taskResults")),
    recordedBy: v.optional(v.id("teachers")),
    recordedAt: v.number(),
  })
    .index("by_child_skill", ["childId", "skillId"])
    .index("by_child_domain", ["childId", "domainId"])
    .index("by_kg_recordedAt", ["kindergartenId", "recordedAt"]),

  domainNotes: defineTable({
    childId: v.id("children"),
    domainId: v.id("domains"),
    note: v.string(),
    updatedAt: v.number(),
  }).index("by_child_domain", ["childId", "domainId"]),

  tasks: defineTable({
    kindergartenId: v.optional(v.id("kindergartens")),
    ownerTeacherId: v.optional(v.id("teachers")),
    title: v.string(),
    domainId: v.id("domains"),
    skillId: v.optional(v.id("skills")),
    subdomain: v.optional(v.string()),
    level: v.number(),
    age: v.number(),
    duration: v.number(),
    type: v.union(
      v.literal("individual"),
      v.literal("small_group"),
      v.literal("circle"),
      v.literal("transition"),
    ),
    physical: v.boolean(),
    materials: v.array(v.string()),
    description: v.string(),
    instructions: v.optional(v.string()),
    adaptations: v.optional(v.string()),
    successCriteria: v.optional(v.string()),
    tags: v.array(v.string()),
    visibility: v.union(
      v.literal("private"),
      v.literal("kg"),
      v.literal("public"),
    ),
    status: v.union(v.literal("draft"), v.literal("published")),
    creditRewarded: v.optional(v.boolean()),
    taskMode: v.optional(v.union(v.literal("regular"), v.literal("mapping"))),
    mappingSkill: v.optional(v.string()),
    mappingStageCount: v.optional(v.number()),
    mappingStages: v.optional(v.array(v.object({
      id: v.string(),
      order: v.number(),
      title: v.string(),
      description: v.string(),
      successCriteria: v.optional(v.string()),
      exampleObservation: v.optional(v.string()),
    }))),
  })
    .index("by_kg", ["kindergartenId"])
    .index("by_domain_level", ["domainId", "level"]),

  childMappingProgress: defineTable({
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    taskId: v.id("tasks"),
    currentStage: v.number(),
    completedStages: v.array(v.number()),
    observations: v.optional(v.array(v.object({
      stage: v.number(),
      note: v.string(),
      recordedAt: v.number(),
    }))),
    lastEvaluatedAt: v.number(),
  })
    .index("by_child_task", ["childId", "taskId"])
    .index("by_kg", ["kindergartenId"]),

  taskResults: defineTable({
    kindergartenId: v.id("kindergartens"),
    taskId: v.id("tasks"),
    childId: v.id("children"),
    groupId: v.optional(v.id("groups")),
    result: v.union(v.literal(1), v.literal(2), v.literal(3)),
    note: v.optional(v.string()),
    performedAt: v.number(),
    recordedBy: v.optional(v.id("teachers")),
  })
    .index("by_child", ["childId", "performedAt"])
    .index("by_task", ["taskId"]),

  favorites: defineTable({
    teacherId: v.id("teachers"),
    taskKey: v.string(),
  })
    .index("by_teacher", ["teacherId"])
    .index("by_teacher_key", ["teacherId", "taskKey"]),

  groups: defineTable({
    kindergartenId: v.id("kindergartens"),
    name: v.string(),
    domainId: v.id("domains"),
    skillId: v.optional(v.id("skills")),
    levelRangeMin: v.number(),
    levelRangeMax: v.number(),
    status: v.union(
      v.literal("active"),
      v.literal("needs_update"),
      v.literal("recommend_split"),
      v.literal("archived"),
    ),
    createdBy: v.union(v.literal("manual"), v.literal("auto")),
    lastActivityAt: v.optional(v.number()),
  }).index("by_kg", ["kindergartenId"]),

  groupMembers: defineTable({
    groupId: v.id("groups"),
    childId: v.id("children"),
  })
    .index("by_group", ["groupId"])
    .index("by_child", ["childId"]),

  groupConfig: defineTable({
    kindergartenId: v.id("kindergartens"),
    maxSize: v.number(),
    assignments: v.any(),
    dismissed: v.any(),
  }).index("by_kg", ["kindergartenId"]),

  aiActivities: defineTable({
    kindergartenId: v.id("kindergartens"),
    context: v.object({
      childIds: v.array(v.id("children")),
      groupId: v.optional(v.id("groups")),
      topic: v.optional(v.string()),
      activityType: v.optional(v.string()),
      durationMinutes: v.optional(v.number()),
      goal: v.optional(v.string()),
    }),
    output: v.object({
      title: v.string(),
      duration: v.string(),
      materials: v.array(v.string()),
      steps: v.array(v.string()),
      reasoning: v.optional(v.string()),
      perChildAdaptations: v.optional(
        v.array(
          v.object({
            childId: v.id("children"),
            adaptation: v.string(),
          }),
        ),
      ),
    }),
    promptHash: v.optional(v.string()),
    savedAsTaskId: v.optional(v.id("tasks")),
    createdBy: v.optional(v.id("teachers")),
  }).index("by_kg", ["kindergartenId"]),

  reports: defineTable({
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    type: v.union(v.literal("professional"), v.literal("parents")),
    range: v.object({
      from: v.string(),
      to: v.string(),
      preset: v.optional(v.string()),
    }),
    content: v.object({
      summary: v.string(),
      strengths: v.array(v.string()),
      improvements: v.array(v.string()),
      progress: v.string(),
      recommendations: v.array(v.string()),
      perDomain: v.array(
        v.object({
          domainId: v.id("domains"),
          text: v.string(),
        }),
      ),
    }),
    status: v.union(
      v.literal("ready"),
      v.literal("missing_data"),
      v.literal("draft"),
    ),
    pdfStorageId: v.optional(v.id("_storage")),
    createdBy: v.optional(v.id("teachers")),
  }).index("by_child", ["childId"]),

  fileAssets: defineTable({
    kindergartenId: v.id("kindergartens"),
    ownerTeacherId: v.id("teachers"),
    name: v.string(),
    storageId: v.id("_storage"),
    mimeType: v.string(),
    domainId: v.optional(v.id("domains")),
    age: v.optional(v.number()),
    topic: v.optional(v.string()),
    source: v.union(
      v.literal("created"),
      v.literal("purchased"),
      v.literal("uploaded"),
    ),
    visibility: v.union(v.literal("private"), v.literal("shared")),
    tags: v.array(v.string()),
    folderId: v.optional(v.id("folders")),
  }).index("by_kg", ["kindergartenId"]),

  folders: defineTable({
    kindergartenId: v.id("kindergartens"),
    name: v.string(),
    parentId: v.optional(v.id("folders")),
  }).index("by_kg", ["kindergartenId"]),

  reminders: defineTable({
    kindergartenId: v.id("kindergartens"),
    type: v.union(
      v.literal("activity"),
      v.literal("group_inactive"),
      v.literal("missing_mapping"),
      v.literal("custom"),
    ),
    title: v.string(),
    childId: v.optional(v.id("children")),
    groupId: v.optional(v.id("groups")),
    dueDate: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("done"),
      v.literal("dismissed"),
    ),
  }).index("by_kg_due", ["kindergartenId", "dueDate"]),

  dayStates: defineTable({
    kindergartenId: v.id("kindergartens"),
    date: v.string(),
    state: v.union(
      v.literal("normal"),
      v.literal("busy"),
      v.literal("off"),
    ),
  }).index("by_kg_date", ["kindergartenId", "date"]),

  aiUsage: defineTable({
    teacherId: v.id("teachers"),
    kindergartenId: v.optional(v.id("kindergartens")),
    action: v.string(),
    route: v.string(),
    model: v.string(),
    creditsUsed: v.number(),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_teacher", ["teacherId"])
    .index("by_teacher_date", ["teacherId", "createdAt"]),

  devSession: defineTable({
    key: v.string(),
    activeTeacherId: v.id("teachers"),
  }).index("by_key", ["key"]),

  promoCodes: defineTable({
    code: v.string(),
    description: v.optional(v.string()),
    creditsAmount: v.number(),
    createdByTeacherId: v.id("teachers"),
    createdAt: v.number(),
    expiresAt: v.optional(v.number()),
    maxRedemptions: v.optional(v.number()),
    redemptionCount: v.number(),
    isActive: v.boolean(),
  }).index("by_code", ["code"]),

  promoRedemptions: defineTable({
    promoId: v.id("promoCodes"),
    teacherId: v.id("teachers"),
    creditsGranted: v.number(),
    redeemedAt: v.number(),
  })
    .index("by_promo", ["promoId"])
    .index("by_teacher_promo", ["teacherId", "promoId"]),

  savedReports: defineTable({
    kindergartenId: v.id("kindergartens"),
    childId: v.id("children"),
    teacherId: v.id("teachers"),
    type: v.union(v.literal("professional"), v.literal("parents")),
    kind: v.union(v.literal("basic"), v.literal("ai")),
    body: v.object({
      summary: v.string(),
      strengths: v.string(),
      inProcess: v.string(),
      recommendations: v.string(),
      messageToParents: v.optional(v.string()),
    }),
    perDomain: v.array(
      v.object({
        name: v.string(),
        acquired: v.array(v.string()),
        process: v.array(v.string()),
        difficulty: v.array(v.string()),
      }),
    ),
    createdAt: v.number(),
  })
    .index("by_child_date", ["childId", "createdAt"])
    .index("by_teacher", ["teacherId"]),

  subscriptions: defineTable({
    kindergartenId: v.id("kindergartens"),
    plan: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("canceled"),
      v.literal("past_due"),
    ),
    providerCustomerId: v.optional(v.string()),
    currentPeriodEnd: v.number(),
  }).index("by_kg", ["kindergartenId"]),
});
