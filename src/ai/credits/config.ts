export type Plan = 'free' | 'pro' | 'advanced';

export const AI_PLANS: Record<
  Plan,
  { id: Plan; name: string; labelHe: string; monthlyCredits: number }
> = {
  free:     { id: 'free',     name: 'Free',     labelHe: 'תוכנית חינם',     monthlyCredits: 30 },
  pro:      { id: 'pro',      name: 'Pro',      labelHe: 'תוכנית Pro',      monthlyCredits: 500 },
  advanced: { id: 'advanced', name: 'Advanced', labelHe: 'תוכנית Advanced', monthlyCredits: 3000 },
};

export type AiAction =
  | 'activity.simple'
  | 'activity.personalized'
  | 'activity.long'
  | 'report.ai';

export const AI_ACTION_COSTS: Record<AiAction, number> = {
  'activity.simple': 1,
  'activity.personalized': 2,
  'activity.long': 3,
  'report.ai': 5,
};

// gpt-4o-mini is the production default. gpt-4o / gpt-4.1-mini cost 3× credits.
export type SupportedModel = 'gpt-4o-mini' | 'gpt-4.1-mini' | 'gpt-4o';

export const MODEL_MULTIPLIERS: Record<SupportedModel, number> = {
  'gpt-4o-mini': 1,
  'gpt-4.1-mini': 3,
  'gpt-4o': 3,
};

export const RATE_LIMIT = {
  windowMs: 2 * 60_000,
  maxRequests: 10,
};
