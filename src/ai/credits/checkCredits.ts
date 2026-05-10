import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../../convex/_generated/api';
import type { AiAction, SupportedModel } from './config';

let _client: ConvexHttpClient | null = null;
function getConvex(): ConvexHttpClient {
  if (_client) return _client;
  const url =
    process.env.VITE_CONVEX_URL ||
    process.env.CONVEX_URL ||
    (typeof import.meta !== 'undefined' ? (import.meta as any).env?.VITE_CONVEX_URL : undefined);
  if (!url) {
    throw new Error(
      'Convex URL is not configured. Set VITE_CONVEX_URL in your env.',
    );
  }
  _client = new ConvexHttpClient(url);
  return _client;
}

export type ConsumeResult =
  | {
      ok: true;
      creditsUsed: number;
      remaining: number;
      model: SupportedModel;
    }
  | {
      ok: false;
      error: 'NO_CREDITS' | 'RATE_LIMITED' | 'NO_USER';
      remaining?: number;
      message?: string;
    };

export async function consumeCredits(input: {
  action: AiAction;
  route: string;
  kidsCount?: number;
  durationMinutes?: number;
  advanced?: boolean;
}): Promise<ConsumeResult> {
  const result = await getConvex().mutation(api.aiCredits.consume, input);
  return result as ConsumeResult;
}
