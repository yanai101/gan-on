import { Domain, Mapping, Rating } from '../types';

export type Status = 'acquired' | 'process' | 'difficulty' | 'untapped';

export function statusFromRating(rating: Rating | undefined): Status | null {
  if (rating === 3) return "acquired";
  if (rating === 2) return "process";
  if (rating === 1) return "difficulty";
  return null;
}

export function statusLabel(s: Status | null): string {
  return s === "acquired" ? "נרכש" : s === "process" ? "בתהליך" : s === "difficulty" ? "קושי" : "טרם מופה";
}

export function statusColor(s: Status | null): string {
  return s === "acquired" ? "#5BA987" : s === "process" ? "#E8A845" : s === "difficulty" ? "#D96B5C" : "#B8B0A8";
}

export function statusBg(s: Status | null): string {
  return s === "acquired" ? "#E0F0E5" : s === "process" ? "#FBEFD0" : s === "difficulty" ? "#FBE0DC" : "#EFEBE5";
}

export function computeDomainSummary(mapping: Mapping[string], domain: Domain, age: number) {
  const skills = domain.skills[age] || [];
  const m = mapping?.[domain.id] || {};
  const buckets: Record<Status, string[]> = { acquired: [], process: [], difficulty: [], untapped: [] };
  
  skills.forEach(s => {
    const r = m[s] as Rating | undefined;
    if (r === 3) buckets.acquired.push(s);
    else if (r === 2) buckets.process.push(s);
    else if (r === 1) buckets.difficulty.push(s);
    else buckets.untapped.push(s);
  });
  
  return buckets;
}

export function computeChildProgress(mapping: Mapping[string], age: number, domains: Domain[]) {
  let total = 0, mapped = 0, difficulties = 0;
  
  domains.forEach(d => {
    const skills = d.skills[age] || [];
    total += skills.length;
    const m = mapping?.[d.id] || {};
    skills.forEach(s => {
      if (m[s]) {
        mapped++;
        if (m[s] === 1) difficulties++;
      }
    });
  });
  
  return { 
    total, 
    mapped, 
    difficulties, 
    pct: total ? Math.round((mapped / total) * 100) : 0 
  };
}
