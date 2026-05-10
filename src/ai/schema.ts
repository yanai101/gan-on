import { z } from 'zod';

export const ActivityCategory = z.enum([
  'educational',
  'stations',
  'creative_game',
  'social_emotional',
  'nature',
  'movement',
  'fine_motor',
  'language',
  'math_thinking',
  'any',
]);
export type ActivityCategory = z.infer<typeof ActivityCategory>;

export const CATEGORY_LABEL_HE: Record<ActivityCategory, string> = {
  educational: 'פעילות חינוכית',
  stations: 'תחנות למידה',
  creative_game: 'משחק יצירתי',
  social_emotional: 'חברתי-רגשי',
  nature: 'טבע',
  movement: 'תנועה',
  fine_motor: 'מוטוריקה עדינה',
  language: 'שפה',
  math_thinking: 'חשיבה ומתמטיקה',
  any: 'כל סוג',
};

export const AgeGroup = z.enum(['טרום-חובה', 'חובה', 'מעורב']);
export type AgeGroup = z.infer<typeof AgeGroup>;

export const Setting = z.enum(['indoor', 'outdoor']);
export type Setting = z.infer<typeof Setting>;

export const Difficulty = z.enum(['קל', 'בינוני', 'מאתגר']);
export type Difficulty = z.infer<typeof Difficulty>;

export const GroupMode = z.enum(['small_group', 'individual', 'circle', 'any']);
export type GroupMode = z.infer<typeof GroupMode>;

export const GROUP_MODE_LABEL_HE: Record<GroupMode, string> = {
  small_group: 'קבוצה קטנה',
  individual: 'פרטני',
  circle: 'מפגש מעגל',
  any: 'לפי שיקול הגננת',
};

export const KidRef = z.object({
  name: z.string().min(1),
  age: z.number().int().min(2).max(7),
});
export type KidRef = z.infer<typeof KidRef>;

export const ActivityInput = z.object({
  topic: z.string().trim().max(120).optional(),
  ageGroup: AgeGroup,
  childrenCount: z.number().int().min(1).max(40),
  durationMinutes: z.number().int().min(1).max(120),
  setting: Setting,
  difficulty: Difficulty,
  category: ActivityCategory,
  groupMode: GroupMode.default('any'),
  materials: z.array(z.string().min(1)).max(20).default([]),
  kids: z.array(KidRef).max(40).optional(),
  domainSlug: z.string().min(1).optional(),
  domainName: z.string().min(1).optional(),
  skillName: z.string().min(1).optional(),
  customInstructions: z.string().trim().max(600).optional(),
  advancedModel: z.boolean().optional(),
  taskMode: z.enum(['regular', 'mapping']).optional(),
  mappingSkill: z.string().trim().max(120).optional(),
  mappingStageCount: z.number().int().min(3).max(7).optional(),
});
export type ActivityInput = z.infer<typeof ActivityInput>;

export const MappingStageOutput = z.object({
  id: z.string(),
  order: z.number().int(),
  title: z.string(),
  description: z.string(),
  successCriteria: z.string().optional(),
  exampleObservation: z.string().optional(),
});
export type MappingStageOutput = z.infer<typeof MappingStageOutput>;

export const MappingTaskOutput = z.object({
  title: z.string(),
  mappingSkill: z.string(),
  domainName: z.string(),
  ageGroup: z.string(),
  teacherGuidance: z.string(),
  stages: z.array(MappingStageOutput).min(3).max(7),
  successIndicators: z.array(z.string()).min(1).max(5),
  materials: z.array(z.string()).max(10).default([]),
});
export type MappingTaskOutput = z.infer<typeof MappingTaskOutput>;

export const ActivityStep = z.object({
  order: z.number().int().min(1),
  title: z.string(),
  description: z.string(),
  durationMinutes: z.number().int().optional(),
});
export type ActivityStep = z.infer<typeof ActivityStep>;

export const Adaptation = z.object({
  childName: z.string().min(1),
  note: z.string().min(1),
});
export type Adaptation = z.infer<typeof Adaptation>;

export const ActivityOutput = z.object({
  title: z.string(),
  topic: z.string(),
  ageGroup: z.string(),
  durationMinutes: z.number().int(),
  childrenCount: z.number().int(),
  setting: Setting,
  difficulty: Difficulty,
  category: ActivityCategory,
  objectives: z.array(z.string()).min(1).max(6),
  materials: z.array(z.string()).max(20).default([]),
  preparation: z.array(z.string()).max(10).default([]),
  steps: z.array(ActivityStep).min(2).max(10),
  educationalValue: z.string(),
  variations: z.array(z.string()).max(5).default([]),
  cleanup: z.array(z.string()).max(8).default([]),
  safetyNotes: z.array(z.string()).default([]),
  adaptations: z.array(Adaptation).default([]),
});
export type ActivityOutput = z.infer<typeof ActivityOutput>;
