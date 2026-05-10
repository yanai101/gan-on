import { createFileRoute } from '@tanstack/react-router';
import { chat, toServerSentEventsResponse, convertMessagesToModelMessages } from '@tanstack/ai';
import { openaiText } from '@tanstack/ai-openai';
import { z } from 'zod';
import { ActivityInput } from '~/ai/schema';
import { SYSTEM_PROMPT, buildUserPrompt, MAPPING_SYSTEM_PROMPT, buildMappingUserPrompt } from '~/ai/prompt';
import { emitActivity, emitMappingTask } from '~/ai/tools';
import { consumeCredits } from '~/ai/credits/checkCredits';
import { getModelForAction } from '~/ai/models/routing';
import type { AiAction } from '~/ai/credits/config';

const RequestBody = z.object({
  messages: z.array(z.unknown()).optional(),
  data: z.unknown().optional(),
  input: ActivityInput.optional(),
  route: z.string().optional(),
});

type RawText = { rawText: string };

function extractUserText(m: unknown): string | null {
  if (!m || typeof m !== 'object') return null;
  const msg = m as { role?: string; content?: unknown; parts?: unknown };
  if (msg.role !== 'user') return null;

  if (typeof msg.content === 'string') return msg.content;

  const collect = (arr: unknown): string | null => {
    if (!Array.isArray(arr)) return null;
    const chunks: string[] = [];
    for (const part of arr) {
      if (part && typeof part === 'object') {
        const p = part as { type?: string; content?: unknown; text?: unknown };
        if (p.type === 'text') {
          if (typeof p.content === 'string') chunks.push(p.content);
          else if (typeof p.text === 'string') chunks.push(p.text);
        }
      }
    }
    return chunks.length ? chunks.join('') : null;
  };

  return collect(msg.content) ?? collect(msg.parts);
}

function findInput(body: z.infer<typeof RequestBody>): unknown | RawText {
  if (body.input) return body.input;
  const data = body.data as { input?: unknown } | undefined;
  if (data?.input) return data.input;

  const messages = body.messages ?? [];
  for (let i = messages.length - 1; i >= 0; i--) {
    const text = extractUserText(messages[i]);
    if (text != null) {
      try { return JSON.parse(text); }
      catch { return { rawText: text } satisfies RawText; }
    }
  }
  return undefined;
}

function isRawText(v: unknown): v is RawText {
  return !!v && typeof v === 'object' && 'rawText' in v
    && typeof (v as RawText).rawText === 'string';
}

// Drop the last user message (which we replace with a fresh prompt rebuilt
// from the structured ActivityInput). All other messages — including prior
// assistant tool-call turns and their tool results — are preserved so the
// model can refine its previous emitActivity output instead of starting over.
function dropLastUserMessage<T extends { role?: string }>(messages: Array<T>): Array<T> {
  let lastUserIdx = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i]?.role === 'user') { lastUserIdx = i; break; }
  }
  if (lastUserIdx === -1) return messages;
  return [...messages.slice(0, lastUserIdx), ...messages.slice(lastUserIdx + 1)];
}

export const Route = createFileRoute('/api/generate-activity')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return Response.json({ error: 'Invalid JSON' }, { status: 400 });
        }

        const bodyParsed = RequestBody.safeParse(raw);
        if (!bodyParsed.success) {
          return Response.json({ error: bodyParsed.error.flatten() }, { status: 400 });
        }

        const candidate = findInput(bodyParsed.data);

        if (isRawText(candidate)) {
          return Response.json(
            {
              error: 'Could not parse activity input from user message',
              details: { rawText: candidate.rawText.slice(0, 500) },
            },
            { status: 400 },
          );
        }

        const inputParsed = ActivityInput.safeParse(candidate);
        if (!inputParsed.success) {
          return Response.json(
            { error: 'Invalid activity input', details: inputParsed.error.flatten() },
            { status: 400 },
          );
        }

        if (!process.env.OPENAI_API_KEY) {
          return Response.json(
            { error: 'OPENAI_API_KEY is not configured on the server.' },
            { status: 500 },
          );
        }

        // ----- Credit guard (server-side, atomic) -----
        const route =
          (bodyParsed.data.route as string | undefined) ?? '/ai-activities';
        const action: AiAction =
          (inputParsed.data.kids?.length ?? 0) >= 1
            ? 'activity.personalized'
            : 'activity.simple';

        let charge;
        try {
          charge = await consumeCredits({
            action,
            route,
            kidsCount: inputParsed.data.kids?.length ?? 0,
            durationMinutes: inputParsed.data.durationMinutes,
            advanced: inputParsed.data.advancedModel === true,
          });
        } catch (err) {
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

        const isMapping = inputParsed.data.taskMode === 'mapping';

        const incoming = (bodyParsed.data.messages ?? []) as Array<any>;
        // Normalize UIMessage | ModelMessage → ModelMessage so the OpenAI
        // adapter never receives malformed content (it iterates contentParts).
        const normalized = convertMessagesToModelMessages(incoming);
        const history = dropLastUserMessage(normalized);
        const rebuiltLatest = {
          role: 'user' as const,
          content: isMapping
            ? buildMappingUserPrompt(inputParsed.data)
            : buildUserPrompt(inputParsed.data),
        };

        const { model } = getModelForAction(action, {
          advanced: inputParsed.data.advancedModel === true,
        });
        const stream = chat({
          adapter: openaiText(model),
          systemPrompts: [isMapping ? MAPPING_SYSTEM_PROMPT : SYSTEM_PROMPT],
          messages: [...history, rebuiltLatest] as any,
          tools: [isMapping ? emitMappingTask : emitActivity],
          temperature: 0.8,
        });

        return toServerSentEventsResponse(stream);
      },
    },
  },
});
