import { AiAction, MODEL_MULTIPLIERS, SupportedModel } from '~/ai/credits/config';

export function getModelForAction(
  _action: AiAction,
  opts?: { advanced?: boolean },
): { model: SupportedModel; multiplier: number } {
  // Production default — always use the cheap model. The `advanced` opt-in
  // exists for the existing "regenerate with stronger model" UX in pick-kids;
  // when true, route to gpt-4o (×3 cost via MODEL_MULTIPLIERS).
  const model: SupportedModel = opts?.advanced ? 'gpt-4o' : 'gpt-4o-mini';
  return { model, multiplier: MODEL_MULTIPLIERS[model] };
}
