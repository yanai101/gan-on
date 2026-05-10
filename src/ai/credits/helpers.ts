import {
  AI_ACTION_COSTS,
  AI_PLANS,
  AiAction,
  MODEL_MULTIPLIERS,
  Plan,
  SupportedModel,
} from './config';

export interface CreditUser {
  plan: Plan;
  monthlyCredits: number;
  creditsUsedThisMonth: number;
  creditsResetAt: number;
}

export const getRemainingCredits = (u: CreditUser) =>
  Math.max(0, u.monthlyCredits - u.creditsUsedThisMonth);

export const hasEnoughCredits = (u: CreditUser, required: number) =>
  getRemainingCredits(u) >= required;

export function calculateActionCredits({
  action,
  model,
  kidsCount,
  durationMinutes,
}: {
  action: AiAction;
  model: SupportedModel;
  kidsCount?: number;
  durationMinutes?: number;
}): number {
  let resolved: AiAction = action;
  if ((kidsCount ?? 0) >= 1 && action === 'activity.simple') {
    resolved = 'activity.personalized';
  }
  if ((durationMinutes ?? 0) >= 30) {
    resolved = 'activity.long';
  }
  return AI_ACTION_COSTS[resolved] * MODEL_MULTIPLIERS[model];
}

export function computeNextResetAt(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

export const isResetDue = (u: CreditUser, now = Date.now()) =>
  now >= u.creditsResetAt;

export const formatCredits = (n: number) =>
  new Intl.NumberFormat('he-IL').format(n);

export const planLabelHe = (p: Plan) => AI_PLANS[p].labelHe;

export const defaultProfile = (now = Date.now()): CreditUser => ({
  plan: 'free',
  monthlyCredits: AI_PLANS.free.monthlyCredits,
  creditsUsedThisMonth: 0,
  creditsResetAt: computeNextResetAt(now),
});
