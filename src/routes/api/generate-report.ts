import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { consumeCredits } from '~/ai/credits/checkCredits';

const DomainBucket = z.object({
  name: z.string(),
  acquired: z.array(z.string()).default([]),
  process: z.array(z.string()).default([]),
  difficulty: z.array(z.string()).default([]),
});

const RequestBody = z.object({
  childName: z.string().min(1),
  age: z.number(),
  gender: z.union([z.literal('m'), z.literal('f')]),
  type: z.union([z.literal('professional'), z.literal('parents')]),
  domains: z.array(DomainBucket),
});

type ReportPayload = {
  summary: string;
  strengths: string;
  inProcess: string;
  recommendations: string;
  messageToParents?: string;
};

function buildPrompt(input: z.infer<typeof RequestBody>): string {
  const { childName, age, gender, type, domains } = input;
  const tone =
    type === 'professional'
      ? 'בסגנון מקצועי, מדויק ועובדתי, מתאים לתיק הילד/ה ולהעברה לגננת/יועצת חינוכית.'
      : 'בסגנון חם, נגיש ואוהד, מיועד להורים. בלי ז׳רגון מקצועי.';
  const lines: string[] = [];
  lines.push(
    `כתבי דוח עברית עבור ${childName}, גיל ${age}, ${
      gender === 'f' ? 'בת' : 'בן'
    }. ${tone}`,
  );
  lines.push('');
  lines.push('הנתונים שמופו לפי תחום:');
  for (const d of domains) {
    lines.push(`• ${d.name}:`);
    if (d.acquired.length) lines.push(`   נרכש: ${d.acquired.join(', ')}`);
    if (d.process.length) lines.push(`   בתהליך: ${d.process.join(', ')}`);
    if (d.difficulty.length) lines.push(`   קושי: ${d.difficulty.join(', ')}`);
  }
  lines.push('');
  lines.push(
    'החזירי JSON תקין בלבד עם השדות:',
    '{',
    '  "summary": "פסקה או שתיים — מצב התפתחותי כולל",',
    '  "strengths": "שורות נפרדות עם המיומנויות שנרכשו והחוזקות הבולטות",',
    '  "inProcess": "מיומנויות בתהליך + הסבר קצר על שלב הביניים",',
    '  "recommendations": "המלצות מעשיות להמשך עבודה",' +
      (type === 'parents'
        ? '\n  "messageToParents": "מסר אישי קצר וחם להורים"'
        : ''),
    '}',
  );
  lines.push('');
  lines.push(
    'חובה: בעברית בלבד, פשוט וברור, בלי כותרות בתוך השדות, בלי Markdown, בלי טבלאות.',
  );
  return lines.join('\n');
}

function safeJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    // Sometimes models wrap JSON in fences; try to extract.
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

export const Route = createFileRoute('/api/generate-report')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON' }, { status: 400 });
        }

        const parsed = RequestBody.safeParse(raw);
        if (!parsed.success) {
          return Response.json(
            { error: 'Invalid input', details: parsed.error.flatten() },
            { status: 400 },
          );
        }

        if (!process.env.OPENAI_API_KEY) {
          return Response.json(
            { error: 'OPENAI_API_KEY is not configured on the server.' },
            { status: 500 },
          );
        }

        // Charge before calling — same pattern as /api/generate-activity.
        let charge;
        try {
          charge = await consumeCredits({
            action: 'report.ai',
            route: '/reports',
          });
        } catch {
          return Response.json(
            { error: 'CREDITS_UNAVAILABLE', message: 'שירות הקרדיטים אינו זמין כרגע' },
            { status: 503 },
          );
        }

        if (!charge.ok) {
          const status =
            charge.error === 'NO_CREDITS' ? 402
            : charge.error === 'RATE_LIMITED' ? 429
            : 401;
          const message =
            charge.error === 'NO_CREDITS'
              ? 'נגמרו הקרדיטים החודשיים שלך'
              : charge.error === 'RATE_LIMITED'
              ? 'יותר מדי בקשות בזמן קצר — נסי שוב בעוד דקה'
              : 'לא נמצאה גננת פעילה';
          return Response.json(
            { error: charge.error, message, remaining: charge.remaining ?? 0 },
            { status },
          );
        }

        const prompt = buildPrompt(parsed.data);

        const oaResp = await fetch(
          'https://api.openai.com/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              temperature: 0.7,
              response_format: { type: 'json_object' },
              messages: [
                {
                  role: 'system',
                  content:
                    'את/ה יועצ/ת חינוכית מנוסה בגן ילדים בישראל. מחזיר/ה תמיד JSON תקין בעברית.',
                },
                { role: 'user', content: prompt },
              ],
            }),
          },
        );

        if (!oaResp.ok) {
          const detail = await oaResp.text().catch(() => '');
          return Response.json(
            {
              error: 'OPENAI_FAILED',
              message: 'שירות ה-AI נכשל. הקרדיט נוכה — נסי שוב מאוחר יותר.',
              detail: detail.slice(0, 500),
            },
            { status: 502 },
          );
        }

        const data = await oaResp.json();
        const content: string = data.choices?.[0]?.message?.content ?? '';
        const report = safeJson<ReportPayload>(content);
        if (!report) {
          return Response.json(
            { error: 'PARSE_FAILED', message: 'התקבלה תשובה שאינה JSON תקין.' },
            { status: 502 },
          );
        }

        return Response.json({ ok: true, report });
      },
    },
  },
});
