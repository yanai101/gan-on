import { Task, TransitionIdea, AIActivity } from '../types';

// NOTE: Static seeds for KINDERGARTEN, CHILDREN, DOMAINS and INITIAL_MAPPINGS
// have moved to Convex. See `convex/seedData.ts`. These exports remain here
// only as reference fixtures used by the activities/transitions/AI helpers.

const _legacy_CHILDREN_unused = [
  { id: 1,  name: "יואב",    age: 4, gender: "m", color: "#F4B08C", avatar: "🦊" },
  { id: 2,  name: "קרן",     age: 4, gender: "f", color: "#F8C8DC", avatar: "🦋" },
  { id: 3,  name: "שלומי",   age: 5, gender: "m", color: "#A8D5BA", avatar: "🐢" },
  { id: 4,  name: "נועה",    age: 4, gender: "f", color: "#FFD9A0", avatar: "🐝" },
  { id: 5,  name: "איתי",    age: 5, gender: "m", color: "#B8D9E8", avatar: "🐳" },
  { id: 6,  name: "מאיה",    age: 3, gender: "f", color: "#E8C5E8", avatar: "🦄" },
  { id: 7,  name: "אורי",    age: 5, gender: "m", color: "#C8E6A0", avatar: "🐸" },
  { id: 8,  name: "תמר",     age: 4, gender: "f", color: "#FFC8B0", avatar: "🦩" },
  { id: 9,  name: "דניאל",   age: 4, gender: "m", color: "#A8C8E8", avatar: "🐧" },
  { id: 10, name: "שירה",    age: 3, gender: "f", color: "#F8C8DC", avatar: "🐰" },
  { id: 11, name: "עמית",    age: 5, gender: "m", color: "#FFD9A0", avatar: "🦁" },
  { id: 12, name: "ליה",     age: 4, gender: "f", color: "#A8D5BA", avatar: "🐨" },
  { id: 13, name: "יונתן",   age: 3, gender: "m", color: "#B8D9E8", avatar: "🐬" },
  { id: 14, name: "אביגיל",  age: 5, gender: "f", color: "#E8C5E8", avatar: "🦉" },
  { id: 15, name: "רוני",    age: 4, gender: "m", color: "#F4B08C", avatar: "🐯" },
  { id: 16, name: "טליה",    age: 5, gender: "f", color: "#FFC8B0", avatar: "🌸" },
  { id: 17, name: "אלון",    age: 3, gender: "m", color: "#C8E6A0", avatar: "🐢" },
  { id: 18, name: "מיכל",    age: 5, gender: "f", color: "#FFD9A0", avatar: "🐥" },
];

const _legacy_DOMAINS_unused = [
  {
    id: "language",
    name: "שפה",
    icon: "🧠",
    color: "#F4B08C",
    bg: "#FCEBE0",
    skills: {
      3: ["אוצר מילים", "שיחה ספונטנית", "הבנה והבעה", "הבנת הוראות"],
      4: ["אוצר מילים", "שיחה ספונטנית", "הסקת מסקנות", "יחיד/רבים", "זכר/נקבה", "הבנה והבעה", "הבנת הוראות"],
      5: ["אוצר מילים", "שיחה ספונטנית", "הסקת מסקנות", "יחיד/רבים", "זכר/נקבה", "הבנה והבעה", "הבנת הוראות", "אוריינות", "חריזה", "חלוקה להברות"],
    },
  },
  {
    id: "math",
    name: "חשבון",
    icon: "🔢",
    color: "#A8C8E8",
    bg: "#E5EFF8",
    skills: {
      3: ["ספירה", "מניה", "מושגי גודל", "מושגי מרחב"],
      4: ["ספירה", "מניה", "זיהוי ספרות", "התאמה כמות", "מושגי גודל", "מושגי מרחב"],
      5: ["ספירה", "מניה", "זיהוי ספרות", "התאמה כמות", "רצף", "מושגי גודל", "מושגי מרחב"],
    },
  },
  {
    id: "cognitive",
    name: "קוגניטיבי",
    icon: "🧩",
    color: "#C9A9E0",
    bg: "#EDE0F5",
    skills: {
      3: ["מיון", "הכללה", "סיבה ותוצאה"],
      4: ["מיון", "הכללה", "המשגה", "פתרון בעיות", "סיבה ותוצאה"],
      5: ["מיון", "הכללה", "המשגה", "פתרון בעיות", "סיבה ותוצאה", "זיהוי אבסורד"],
    },
  },
  {
    id: "perception",
    name: "תפיסתי",
    icon: "👁️",
    color: "#7FC8B8",
    bg: "#DFF1EC",
    skills: {
      3: ["אבחנה חזותית", "זיכרון חזותי", "זיכרון שמיעתי"],
      4: ["אבחנה חזותית", "זיכרון חזותי", "רצף חזותי", "זיכרון שמיעתי", "רצף שמיעתי"],
      5: ["אבחנה חזותית", "זיכרון חזותי", "רצף חזותי", "תפיסה חזותית", "זיכרון שמיעתי", "רצף שמיעתי"],
    },
  },
  {
    id: "fine_motor",
    name: "מוטוריקה עדינה",
    icon: "✂️",
    color: "#F8B8C8",
    bg: "#FBE4EA",
    skills: {
      3: ["ציור", "השחלה"],
      4: ["ציור", "השחלה", "גזירה", "העתקה"],
      5: ["ציור", "השחלה", "גזירה", "העתקה", "גרפו־מוטורי"],
    },
  },
  {
    id: "gross_motor",
    name: "מוטוריקה גסה",
    icon: "🏃",
    color: "#F5C95C",
    bg: "#FBEFD0",
    skills: {
      3: ["קפיצה", "שיווי משקל"],
      4: ["קפיצה", "שיווי משקל", "תיאום תנועה", "תפיסת כדור"],
      5: ["קפיצה", "שיווי משקל", "תיאום תנועה", "תפיסת כדור"],
    },
  },
  {
    id: "social",
    name: "חברתי-רגשי",
    icon: "❤️",
    color: "#E88B8B",
    bg: "#F8DCDC",
    skills: {
      3: ["משחק לצד חברים", "ביטוי רגשות", "הפרדה"],
      4: ["משחק עם חברים", "ביטוי רגשות", "שיתוף פעולה", "ויסות"],
      5: ["שיתוף פעולה", "ביטוי רגשות", "ויסות", "פתרון קונפליקטים", "מנהיגות"],
    },
  },
  {
    id: "attention",
    name: "קשב",
    icon: "🎯",
    color: "#F5A87A",
    bg: "#FBE2D2",
    skills: {
      3: ["הקשבה לסיפור קצר", "התמדה במשימה"],
      4: ["הקשבה לסיפור", "התמדה במשימה", "מעבר בין משימות"],
      5: ["הקשבה ממושכת", "התמדה במשימה", "מעבר בין משימות", "ויסות תשומת לב"],
    },
  },
];

const _legacy_INITIAL_MAPPINGS_unused: Record<number, Record<string, Record<string, 1 | 2 | 3>>> = {
  1: {
    language: { "אוצר מילים": 3, "שיחה ספונטנית": 3, "הסקת מסקנות": 2, "יחיד/רבים": 2, "זכר/נקבה": 2, "הבנה והבעה": 3, "הבנת הוראות": 1 },
    cognitive: { "מיון": 3, "הכללה": 2, "המשגה": 2, "פתרון בעיות": 2, "סיבה ותוצאה": 3 },
    fine_motor: { "ציור": 2, "השחלה": 3, "גזירה": 1, "העתקה": 2 },
  },
  2: {
    language: { "אוצר מילים": 3, "שיחה ספונטנית": 3, "הסקת מסקנות": 3, "יחיד/רבים": 3, "זכר/נקבה": 3, "הבנה והבעה": 3, "הבנת הוראות": 3 },
    math: { "ספירה": 3, "מניה": 2, "זיהוי ספרות": 2, "התאמה כמות": 2, "מושגי גודל": 3, "מושגי מרחב": 3 },
  },
  // ... and so on. I'll include the rest as well to be complete.
  3: {
    language: { "אוצר מילים": 2, "שיחה ספונטנית": 2, "הסקת מסקנות": 2, "יחיד/רבים": 3, "זכר/נקבה": 3, "הבנה והבעה": 2, "הבנת הוראות": 2, "אוריינות": 1, "חריזה": 1, "חלוקה להברות": 1 },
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

export const TASK_BANK: Task[] = [
  { id: "t1", title: "סדרות צבעים", domain: "חשבון", subdomain: "דפוסים", level: 2, age: 4, duration: 5, type: "small_group", physical: true, materials: ["כפתורים", "כרטיסיות"], description: "תרגול הכרת רצפים והשלמת דפוסים פשוטים", tags: ["דפוסים", "צבעים"] },
  { id: "t2", title: "חלוקה להברות", domain: "שפה", subdomain: "מודעות פונולוגית", level: 2, age: 5, duration: 5, type: "small_group", physical: true, materials: [], description: "מחלקים מילים להברות תוך כדי מחיאות כפיים", tags: ["מודעות פונולוגית"] },
  { id: "t3", title: "בנק האותיות", domain: "שפה", subdomain: "אוריינות", level: 3, age: 5, duration: 10, type: "individual", physical: true, materials: ["כרטיסיות אותיות"], description: "זיהוי אותיות, שיוך לצליל פתיחה של שמות חפצים", tags: ["אותיות", "צליל"] },
  { id: "t4", title: "מי המנהיג", domain: "חברתי-רגשי", subdomain: "אינטראקציה", level: 1, age: 4, duration: 5, type: "circle", physical: true, materials: [], description: "ילד אחד מחקה את תנועות המנהיג בלי לדעת מי הוא", tags: ["קשב", "תצפית"] },
  { id: "t5", title: "מסע על הקו", domain: "מוטוריקה עדינה", subdomain: "הכנה לכתיבה", level: 1, age: 3, duration: 3, type: "individual", physical: true, materials: ["דף עם קווים"], description: "העברת אצבע ואז עיפרון על קווים מגוונים", tags: ["גרפומוטוריקה"] },
  { id: "t6", title: "הסיפור המתגלגל", domain: "שפה", subdomain: "הבעה", level: 2, age: 5, duration: 10, type: "circle", physical: false, materials: [], description: "כל ילד מוסיף משפט לסיפור משותף", tags: ["דמיון", "אוצר מילים"] },
  { id: "t7", title: "ספירה וקפיצות", domain: "חשבון", subdomain: "מנייה", level: 1, age: 3, duration: 1, type: "transition", physical: true, materials: [], description: "סופרים מ-10 לאחור עם קפיצה כל מספר", tags: ["מנייה", "תנועה"] },
  { id: "t8", title: "פסל קפוא", domain: "קשב", subdomain: "עיכוב תגובה", level: 1, age: 3, duration: 1, type: "transition", physical: true, materials: [], description: "כשאומרים פסל - כולם קופאים", tags: ["קשב", "תנועה"] },
  { id: "t10", title: "בנייה לפי הוראה", domain: "קוגניטיבי", subdomain: "ביצוע הוראות", level: 2, age: 4, duration: 10, type: "small_group", physical: true, materials: ["קוביות"], description: "בנייה לפי הוראה כפולה ומשולבת", tags: ["הוראות", "בנייה"] },
];

export const TRANSITION_IDEAS: TransitionIdea[] = [
  { title: "פסל קפוא", instruction: "כשאני אומרת 'פסל!' כולם קופאים במקום. מי שזז יוצא.", times: ["30s", "60s", "180s"], size: ["few", "all"], domain: "attention", timeLabel: "60 שניות", sizeLabel: "קבוצה / כל הגן" },
  { title: "מספר לחישה", instruction: "אני לוחשת מספר באוזן הראשון, הוא מעביר הלאה - האחרון יגיד בקול.", times: ["60s", "180s"], size: ["few", "all"], domain: "language", timeLabel: "דקה", sizeLabel: "קבוצה" },
  { title: "אני רואה משהו…", instruction: "אני רואה משהו אדום בחדר! מי מוצא ראשון?", times: ["30s", "60s"], size: ["one", "few", "all"], domain: "any", timeLabel: "30 שניות", sizeLabel: "כולם" },
  { title: "מחיאות לפי שם", instruction: "כל ילד מוחא כפיים לפי כמות ההברות בשמו (נו-עה = 2)", times: ["60s", "180s"], size: ["few", "all"], domain: "language", timeLabel: "דקה", sizeLabel: "קבוצה" },
  { title: "כיסא חם", instruction: "ילד יושב באמצע, כל אחד אומר משהו חיובי עליו.", times: ["180s"], size: ["all"], domain: "social", timeLabel: "3 דקות", sizeLabel: "כל הגן" },
  { title: "תרגיל נשימה", instruction: "שואפים 4 שניות, נושפים 6 שניות. שלוש פעמים ביחד.", times: ["30s", "60s"], size: ["one", "few", "all"], domain: "emotional", timeLabel: "30 שניות", sizeLabel: "כולם" },
  { title: "תנועה מצחיקה", instruction: "כל ילד ממציא תנועה אחת והאחרים מחקים.", times: ["60s", "180s"], size: ["few", "all"], domain: "motor", timeLabel: "דקה", sizeLabel: "קבוצה" },
  { title: "צייד הצורות", instruction: "תוך 30 שניות מצא 3 צורות עגולות בחדר.", times: ["30s", "60s"], size: ["one", "few"], domain: "any", timeLabel: "30 שניות", sizeLabel: "פרטני / קבוצה" },
];

export const AI_ACTIVITIES: Record<string, AIActivity> = {
  "חלוקה להברות": {
    title: "מסע ההברות הקופצות",
    duration: "15 דק׳",
    materials: ["טוש", "כרטיסיות עם מילים מאוירות", "מקום פתוח לקפיצה"],
    steps: [
      "הציגי לילד מילה מוכרת (תפוח, ילדה, אופנוע) עם איור",
      "אמרי את המילה לאט תוך מחיאות כפיים על כל הברה",
      "הזמיני את הילד לקפוץ קפיצה אחת על כל הברה",
      "התחילי במילים בנות 2 הברות, התקדמי ל-3 הברות",
      "סיימי במשחק 'מי המילה הארוכה ביותר?'",
    ],
  },
  "הבנת הוראות": {
    title: "מפקדת המשימות",
    duration: "10 דק׳",
    materials: ["חפצים שונים בחדר"],
    steps: [
      "התחילי בהוראה אחת ('הביאי לי את הכדור האדום')",
      "עברי לשתי הוראות ברצף ('הביאי כדור ואז שבי על הכיסא')",
      "הוסיפי תנאי ('אם הספר ירוק, שימי אותו על השולחן')",
      "תני לילד להיות המפקד ולתת לך הוראות",
    ],
  },
  "גזירה": {
    title: "סלון יופי לדפים",
    duration: "20 דק׳",
    materials: ["מספריים בטיחותיים", "דפים עם קווים בעובי משתנה"],
    steps: [
      "התחילי בגזירת קווים ישרים עבים",
      "המשיכי לקווים גליים",
      "סיימי בגזירת צורות פשוטות (עיגול, ריבוע)",
      "הצמידי את החתיכות ליצירת קולאז׳",
    ],
  },
  "default": {
    title: "פעילות מותאמת",
    duration: "15 דק׳",
    materials: ["חומרי גן רגילים"],
    steps: [
      "פתחי במשחק חופשי הקשור למיומנות",
      "הוסיפי אתגר מדורג",
      "תני משוב חיובי על כל ניסיון",
      "סכמי בשיחה קצרה על מה הילד למד",
    ],
  },
};

export const ACTIVITY_IDEAS: Record<string, any[]> = {
  transition: [
    { title: "צעדי חיות", duration: 1, domain: "מוטוריקה", topics: ["טבע"], steps: ["בקשי מהילדים לעבור כמו חיה שתבחרי (חתול, צפרדע, נחש)", "החליפי חיה כל 15 שניות"], materials: [], reasonHint: "מצוין למעבר בין פעילויות, מפעיל את הגוף" },
    { title: "ספירה לאחור עם קפיצות", duration: 1, domain: "חשבון", topics: [], steps: ["סופרים יחד מ-10 לאחור", "בכל מספר עושים קפיצה במקום"], materials: [], reasonHint: "מחבר תנועה למתמטיקה" },
    { title: "לחישות במעגל", duration: 3, domain: "חברתי-רגשי", topics: [], steps: ["יושבים במעגל", "אומרים לאוזן של החבר משפט קצר", "החבר מעביר לחבר הבא"], materials: [], reasonHint: "מחזק קשב והקשבה" },
  ],
  small_group: [
    { title: "סדרות ודפוסים", duration: 5, domain: "חשבון", topics: [], steps: ["הציגי סדרה של 3 צבעים/צורות", "בקשי מהילדים להמשיך את הסדרה", "הוסיפי קושי בהדרגה"], materials: ["כפתורים צבעוניים", "כרטיסיות"], reasonHint: "מפתח חשיבה לוגית והבנת רצפים" },
    { title: "הברות בידיים", duration: 3, domain: "שפה", topics: [], steps: ["בחרי מילה (כמו פ-ר-פ-ר)", "מוחאים כף לכל הברה", "מתחילים פשוט ועוברים למילים ארוכות"], materials: [], reasonHint: "פיתוח מודעות פונולוגית בדרך משחקית" },
    { title: "אמן ההרגשות", duration: 5, domain: "חברתי-רגשי", topics: ["רגשות"], steps: ["כל ילד מצייר פנים שמראות רגש", "האחרים מנחשים", "מדברים על מה גורם לרגש הזה"], materials: ["דפים", "צבעים"], reasonHint: "מפתח אוצר רגשות וזיהוי הבעות" },
    { title: "בנייה לפי הוראה", duration: 10, domain: "קוגניטיבי", topics: [], steps: ["תני הוראה: בנו מגדל מ-5 קוביות", "אחר כך הוראה כפולה: בנו מגדל וגשר", "תגברי לפי היכולת"], materials: ["קוביות עץ"], reasonHint: "מתרגל הבנת הוראות וביצוע מורכב" },
  ],
  individual: [
    { title: "מסע על הקו", duration: 3, domain: "מוטוריקה עדינה", topics: [], steps: ["הניחי דף עם קווים מגוונים", "בקשי מהילד להעביר אצבע על הקו", "אחר כך עם עיפרון"], materials: ["דף עם קווים"], reasonHint: "מכין את היד לכתיבה" },
    { title: "אוסף החפצים", duration: 5, domain: "שפה", topics: [], steps: ["שימי 5 חפצים על השולחן", "בקשי מהילד למצוא את כל מה שמתחיל בצליל מסוים", "החליפו תפקידים"], materials: ["חפצים מהגן"], reasonHint: "מודעות לצליל פתיחה - בסיס לקריאה" },
  ],
  circle: [
    { title: "מי המנהיג?", duration: 5, domain: "חברתי-רגשי", topics: [], steps: ["ילד אחד יוצא מהחדר", "בוחרים מנהיג שכולם מחקים את התנועות שלו", "הילד שחזר מנסה לזהות"], materials: [], reasonHint: "פיתוח קשב, תצפית והובלה" },
    { title: "הסיפור המתגלגל", duration: 10, domain: "שפה", topics: [], steps: ["מתחילים סיפור במשפט אחד", "כל ילד מוסיף משפט בתורו", "מסיימים ביחד"], materials: [], reasonHint: "מפתח דמיון, אוצר מילים והקשבה לחברים" },
  ],
};
