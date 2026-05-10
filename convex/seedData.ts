export const SEED_KINDERGARTEN = {
  name: "גן תפוח",
  teacher: "מירי",
  // Placeholder only. The real owner email is taken from the OWNER_EMAIL
  // Convex env var by `bootstrap.ensureUserOne`, which patches the seeded
  // teacher on first load. Never put a real PII email here.
  teacherEmail: "owner@local.demo",
  yearStart: "תשפ״ה",
};

export const SEED_CHILDREN = [
  { extId: 1, name: "יואב", age: 4, gender: "m" as const, color: "#F4B08C", avatar: "🦊" },
  { extId: 2, name: "קרן", age: 4, gender: "f" as const, color: "#F8C8DC", avatar: "🦋" },
  { extId: 3, name: "שלומי", age: 5, gender: "m" as const, color: "#A8D5BA", avatar: "🐢" },
  { extId: 4, name: "נועה", age: 4, gender: "f" as const, color: "#FFD9A0", avatar: "🐝" },
  { extId: 5, name: "איתי", age: 5, gender: "m" as const, color: "#B8D9E8", avatar: "🐳" },
  { extId: 6, name: "מאיה", age: 3, gender: "f" as const, color: "#E8C5E8", avatar: "🦄" },
  { extId: 7, name: "אורי", age: 5, gender: "m" as const, color: "#C8E6A0", avatar: "🐸" },
  { extId: 8, name: "תמר", age: 4, gender: "f" as const, color: "#FFC8B0", avatar: "🦩" },
  { extId: 9, name: "דניאל", age: 4, gender: "m" as const, color: "#A8C8E8", avatar: "🐧" },
  { extId: 10, name: "שירה", age: 3, gender: "f" as const, color: "#F8C8DC", avatar: "🐰" },
  { extId: 11, name: "עמית", age: 5, gender: "m" as const, color: "#FFD9A0", avatar: "🦁" },
  { extId: 12, name: "ליה", age: 4, gender: "f" as const, color: "#A8D5BA", avatar: "🐨" },
  { extId: 13, name: "יונתן", age: 3, gender: "m" as const, color: "#B8D9E8", avatar: "🐬" },
  { extId: 14, name: "אביגיל", age: 5, gender: "f" as const, color: "#E8C5E8", avatar: "🦉" },
  { extId: 15, name: "רוני", age: 4, gender: "m" as const, color: "#F4B08C", avatar: "🐯" },
  { extId: 16, name: "טליה", age: 5, gender: "f" as const, color: "#FFC8B0", avatar: "🌸" },
  { extId: 17, name: "אלון", age: 3, gender: "m" as const, color: "#C8E6A0", avatar: "🐢" },
  { extId: 18, name: "מיכל", age: 5, gender: "f" as const, color: "#FFD9A0", avatar: "🐥" },
];

export const SEED_DOMAINS = [
  {
    slug: "language",
    name: "שפה",
    icon: "🧠",
    color: "#F4B08C",
    bg: "#FCEBE0",
    skills: {
      3: ["אוצר מילים", "שיחה ספונטנית", "הבנה והבעה", "הבנת הוראות"],
      4: ["אוצר מילים", "שיחה ספונטנית", "הסקת מסקנות", "יחיד/רבים", "זכר/נקבה", "הבנה והבעה", "הבנת הוראות", "אוריינות", "סיפור ברצף"],
      5: ["אוצר מילים", "שיחה ספונטנית", "הסקת מסקנות", "יחיד/רבים", "זכר/נקבה", "הבנה והבעה", "הבנת הוראות", "אוריינות", "סיפור ברצף", "חלוקה להברות"],
    },
  },
  {
    slug: "literacy",
    name: "מוכנות לקריאה וכתיבה",
    icon: "📖",
    color: "#B39DDB",
    bg: "#EDE7F6",
    skills: {
      3: ["חריזה"],
      4: ["חריזה", "צליל פותח", "צליל סוגר", "חלוקה להברות", "זיהוי אותיות"],
      5: ["חריזה", "צליל פותח", "צליל סוגר", "חלוקה להברות", "חלוקה לצלילים", "קשרי צליל-אות", "כתיבה פונטית", "זיהוי אותיות"],
    },
  },
  {
    slug: "math",
    name: "חשבון",
    icon: "🔢",
    color: "#A8C8E8",
    bg: "#E5EFF8",
    skills: {
      3: ["ספירה", "מניה", "מושגי גודל", "מושגי מרחב"],
      4: ["ספירה", "מניה", "זיהוי ספרות", "התאמה כמות", "התאמת כמות לכמות", "התאמת כמות למספר", "מושגי גודל", "מושגי מרחב", "רצף"],
      5: ["ספירה", "מניה", "זיהוי ספרות", "התאמה כמות", "התאמת כמות לכמות", "התאמת כמות למספר", "רצף", "מושגי גודל", "מושגי מרחב", "פעולות פשוטות", "בעיות מילוליות"],
    },
  },
  {
    slug: "cognitive",
    name: "קוגניטיבי",
    icon: "🧩",
    color: "#C9A9E0",
    bg: "#EDE0F5",
    skills: {
      3: ["מיון", "הכללה", "סיבה ותוצאה"],
      4: ["מיון", "הכללה", "המשגה", "פתרון בעיות", "סיבה ותוצאה", "זיהוי אבסורד"],
      5: ["מיון", "הכללה", "המשגה", "פתרון בעיות", "סיבה ותוצאה", "זיהוי אבסורד", "חשיבה לוגית"],
    },
  },
  {
    slug: "perception",
    name: "תפיסתי",
    icon: "👁️",
    color: "#7FC8B8",
    bg: "#DFF1EC",
    skills: {
      3: ["אבחנה חזותית", "זיכרון חזותי", "זיכרון שמיעתי"],
      4: ["אבחנה חזותית", "זיכרון חזותי", "רצף חזותי", "זיכרון שמיעתי", "רצף שמיעתי"],
      5: ["אבחנה חזותית", "זיכרון חזותי", "רצף חזותי", "תפיסה חזותית", "זיכרון שמיעתי", "רצף שמיעתי", "תפיסת מרחב"],
    },
  },
  {
    slug: "fine_motor",
    name: "מוטוריקה עדינה",
    icon: "✂️",
    color: "#F8B8C8",
    bg: "#FBE4EA",
    skills: {
      3: ["ציור", "השחלה", "אחיזת כלי כתיבה"],
      4: ["ציור", "השחלה", "גזירה", "העתקה", "אחיזה פונקציונלית"],
      5: ["ציור", "השחלה", "גזירה", "העתקה", "גרפו־מוטורי", "דיוק בציור"],
    },
  },
  {
    slug: "gross_motor",
    name: "מוטוריקה גסה",
    icon: "🏃",
    color: "#F5C95C",
    bg: "#FBEFD0",
    skills: {
      3: ["קפיצה", "שיווי משקל", "הליכה על קו", "ריצה"],
      4: ["קפיצה", "שיווי משקל", "תיאום תנועה", "תפיסת כדור", "טיפוס", "ריצה"],
      5: ["קפיצה", "שיווי משקל", "תיאום תנועה", "תפיסת כדור", "משחקי כדור", "ריצה"],
    },
  },
  {
    slug: "social",
    name: "חברתי-רגשי",
    icon: "❤️",
    color: "#E88B8B",
    bg: "#F8DCDC",
    skills: {
      3: ["משחק לצד חברים", "ביטוי רגשות", "הפרדה", "קבלת סמכות"],
      4: ["משחק עם חברים", "ביטוי רגשות", "שיתוף פעולה", "ויסות", "פתרון בעיות"],
      5: ["שיתוף פעולה", "ביטוי רגשות", "ויסות", "פתרון קונפליקטים", "מנהיגות", "אמפתיה"],
    },
  },
  {
    slug: "attention",
    name: "קשב",
    icon: "🎯",
    color: "#F5A87A",
    bg: "#FBE2D2",
    skills: {
      3: ["הקשבה לסיפור קצר", "התמדה במשימה", "התארגנות"],
      4: ["הקשבה לסיפור", "התמדה במשימה", "מעבר בין משימות", "דחיית סיפוקים", "התארגנות"],
      5: ["הקשבה ממושכת", "התמדה במשימה", "מעבר בין משימות", "ויסות תשומת לב", "עבודה עצמאית", "התארגנות"],
    },
  },
];

export const SEED_INITIAL_MAPPINGS: Record<number, Record<string, Record<string, 1 | 2 | 3>>> = {
  1: {
    language: { "אוצר מילים": 3, "שיחה ספונטנית": 3, "הסקת מסקנות": 2, "יחיד/רבים": 2, "זכר/נקבה": 2, "הבנה והבעה": 3, "הבנת הוראות": 1 },
    cognitive: { "מיון": 3, "הכללה": 2, "המשגה": 2, "פתרון בעיות": 2, "סיבה ותוצאה": 3 },
    fine_motor: { "ציור": 2, "השחלה": 3, "גזירה": 1, "העתקה": 2 },
  },
  2: {
    language: { "אוצר מילים": 3, "שיחה ספונטנית": 3, "הסקת מסקנות": 3, "יחיד/רבים": 3, "זכר/נקבה": 3, "הבנה והבעה": 3, "הבנת הוראות": 3 },
    math: { "ספירה": 3, "מניה": 2, "זיהוי ספרות": 2, "התאמה כמות": 2, "מושגי גודל": 3, "מושגי מרחב": 3 },
  },
  3: {
    language: { "אוצר מילים": 2, "שיחה ספונטנית": 2, "הסקת מסקנות": 2, "יחיד/רבים": 3, "זכר/נקבה": 3, "הבנה והבעה": 2, "הבנת הוראות": 2, "אוריינות": 1 },
    literacy: { "חריזה": 1, "חלוקה להברות": 1 },
    attention: { "הקשבה ממושכת": 1, "התמדה במשימה": 1, "מעבר בין משימות": 2, "ויסות תשומת לב": 1 },
  },
  4: {
    language: { "אוצר מילים": 3, "שיחה ספונטנית": 3, "הסקת מסקנות": 2, "יחיד/רבים": 2, "זכר/נקבה": 3, "הבנה והבעה": 3, "הבנת הוראות": 2 },
    social: { "משחק עם חברים": 3, "ביטוי רגשות": 3, "שיתוף פעולה": 3, "ויסות": 2 },
  },
  5: {
    math: { "ספירה": 3, "מניה": 3, "זיהוי ספרות": 3, "התאמה כמות": 3, "רצף": 3, "מושגי גודל": 3, "מושגי מרחב": 2 },
    cognitive: { "מיון": 3, "הכללה": 3, "המשגה": 3, "פתרון בעיות": 3, "סיבה ותוצאה": 3, "זיהוי אבסורד": 2 },
  },
};

export const SEED_TASKS = [
  { extId: "t1", title: "סדרות צבעים", domainSlug: "math", subdomain: "דפוסים", level: 2, age: 4, duration: 5, type: "small_group" as const, physical: true, materials: ["כפתורים", "כרטיסיות"], description: "תרגול הכרת רצפים והשלמת דפוסים פשוטים", tags: ["דפוסים", "צבעים"] },
  { extId: "t2", title: "חלוקה להברות", domainSlug: "language", subdomain: "מודעות פונולוגית", level: 2, age: 5, duration: 5, type: "small_group" as const, physical: true, materials: [], description: "מחלקים מילים להברות תוך כדי מחיאות כפיים", tags: ["מודעות פונולוגית"] },
  { extId: "t3", title: "בנק האותיות", domainSlug: "language", subdomain: "אוריינות", level: 3, age: 5, duration: 10, type: "individual" as const, physical: true, materials: ["כרטיסיות אותיות"], description: "זיהוי אותיות, שיוך לצליל פתיחה של שמות חפצים", tags: ["אותיות", "צליל"] },
  { extId: "t4", title: "מי המנהיג", domainSlug: "social", subdomain: "אינטראקציה", level: 1, age: 4, duration: 5, type: "circle" as const, physical: true, materials: [], description: "ילד אחד מחקה את תנועות המנהיג בלי לדעת מי הוא", tags: ["קשב", "תצפית"] },
  { extId: "t5", title: "מסע על הקו", domainSlug: "fine_motor", subdomain: "הכנה לכתיבה", level: 1, age: 3, duration: 3, type: "individual" as const, physical: true, materials: ["דף עם קווים"], description: "העברת אצבע ואז עיפרון על קווים מגוונים", tags: ["גרפומוטוריקה"] },
  { extId: "t6", title: "הסיפור המתגלגל", domainSlug: "language", subdomain: "הבעה", level: 2, age: 5, duration: 10, type: "circle" as const, physical: false, materials: [], description: "כל ילד מוסיף משפט לסיפור משותף", tags: ["דמיון", "אוצר מילים"] },
  { extId: "t7", title: "ספירה וקפיצות", domainSlug: "math", subdomain: "מנייה", level: 1, age: 3, duration: 1, type: "transition" as const, physical: true, materials: [], description: "סופרים מ-10 לאחור עם קפיצה כל מספר", tags: ["מנייה", "תנועה"] },
  { extId: "t8", title: "פסל קפוא", domainSlug: "attention", subdomain: "עיכוב תגובה", level: 1, age: 3, duration: 1, type: "transition" as const, physical: true, materials: [], description: "כשאומרים פסל - כולם קופאים", tags: ["קשב", "תנועה"] },
  { extId: "t10", title: "בנייה לפי הוראה", domainSlug: "cognitive", subdomain: "ביצוע הוראות", level: 2, age: 4, duration: 10, type: "small_group" as const, physical: true, materials: ["קוביות"], description: "בנייה לפי הוראה כפולה ומשולבת", tags: ["הוראות", "בנייה"] },
];
