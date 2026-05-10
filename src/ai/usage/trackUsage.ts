import { AiAction, SupportedModel } from '~/ai/credits/config';

export interface UsageRow {
  action: AiAction;
  route: string;
  model: SupportedModel;
  creditsUsed: number;
  inputTokens?: number;
  outputTokens?: number;
  createdAt: number;
}

export function buildUsageRow(input: {
  action: AiAction;
  route: string;
  model: SupportedModel;
  creditsUsed: number;
  inputTokens?: number;
  outputTokens?: number;
}): UsageRow {
  return { ...input, createdAt: Date.now() };
}
