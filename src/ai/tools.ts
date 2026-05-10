import { toolDefinition } from '@tanstack/ai';
import { z } from 'zod';
import { ActivityOutput, MappingTaskOutput } from './schema';

export const emitActivityDef = toolDefinition({
  name: 'emitActivity',
  description:
    'מחזירה את הפעילות החינוכית הסופית במבנה JSON. יש לקרוא לפונקציה זו בדיוק פעם אחת בתום החשיבה.',
  inputSchema: ActivityOutput,
  outputSchema: z.object({ ok: z.literal(true) }),
});

export const emitActivity = emitActivityDef.server(async () => {
  return { ok: true } as const;
});

export const emitMappingTaskDef = toolDefinition({
  name: 'emitMappingTask',
  description:
    'מחזירה משימת מיפוי התפתחותית עם שלבים מובנים. יש לקרוא פעם אחת בלבד.',
  inputSchema: MappingTaskOutput,
  outputSchema: z.object({ ok: z.literal(true) }),
});

export const emitMappingTask = emitMappingTaskDef.server(async () => {
  return { ok: true } as const;
});
