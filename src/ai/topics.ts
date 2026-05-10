import type { AgeGroup } from './schema';

const SHARED_TOPICS = [
  'עונות השנה',
  'החי בגינה',
  'צבעים וצורות',
  'רגשות ותחושות',
  'אגדות עם',
  'מים ושלוליות',
  'תחבורה',
  'משפחה',
  'חברות בגן',
  'פירות וירקות',
  'מחזור ושמירה על הסביבה',
  'הגוף שלי',
  'מקצועות וקהילה',
  'חמשת החושים',
];

const TROM_HOVA_EXTRA = [
  'משחקי חצר ראשונים',
  'הכרת שמות החברים',
  'ימי השבוע',
  'מסיבת בלונים',
];

const HOVA_EXTRA = [
  'אותיות וצלילים',
  'מספרים עד 10',
  'חגי ישראל',
  'חוקרים את החלל',
  'דינוזאורים',
  'מסע מסביב לעולם',
];

export function pickRandomTopic(ageGroup: AgeGroup): string {
  const pool = [
    ...SHARED_TOPICS,
    ...(ageGroup === 'טרום-חובה' ? TROM_HOVA_EXTRA : []),
    ...(ageGroup === 'חובה' ? HOVA_EXTRA : []),
    ...(ageGroup === 'מעורב' ? [...TROM_HOVA_EXTRA, ...HOVA_EXTRA] : []),
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}
