import { parsePartialJSON } from '@tanstack/ai';
import type { ActivityOutput, MappingTaskOutput } from './schema';

interface MessageLike {
  role: string;
  parts: ReadonlyArray<unknown>;
}

export function extractActivityPartial(
  messages: ReadonlyArray<MessageLike>,
): Partial<ActivityOutput> | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== 'assistant') continue;
    for (let j = m.parts.length - 1; j >= 0; j--) {
      const part = m.parts[j] as {
        type?: string;
        name?: string;
        input?: unknown;
        arguments?: string;
      };
      if (part?.type === 'tool-call' && part.name === 'emitActivity') {
        if (part.input && typeof part.input === 'object') {
          return part.input as Partial<ActivityOutput>;
        }
        if (typeof part.arguments === 'string' && part.arguments.length > 0) {
          const parsed = tryParsePartialJson(part.arguments);
          if (parsed && typeof parsed === 'object') {
            return parsed as Partial<ActivityOutput>;
          }
        }
      }
    }
  }
  return null;
}

export function extractMappingTaskPartial(
  messages: ReadonlyArray<MessageLike>,
): Partial<MappingTaskOutput> | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== 'assistant') continue;
    for (let j = m.parts.length - 1; j >= 0; j--) {
      const part = m.parts[j] as {
        type?: string;
        name?: string;
        input?: unknown;
        arguments?: string;
      };
      if (part?.type === 'tool-call' && part.name === 'emitMappingTask') {
        if (part.input && typeof part.input === 'object') {
          return part.input as Partial<MappingTaskOutput>;
        }
        if (typeof part.arguments === 'string' && part.arguments.length > 0) {
          const parsed = tryParsePartialJson(part.arguments);
          if (parsed && typeof parsed === 'object') {
            return parsed as Partial<MappingTaskOutput>;
          }
        }
      }
    }
  }
  return null;
}

function tryParsePartialJson(s: string): unknown {
  try { return parsePartialJSON(s); } catch { return null; }
}
