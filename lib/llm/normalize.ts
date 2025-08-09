import OpenAI from "openai";
import { z } from "zod";
import { detectDecisionDate } from "@/lib/parsers/date-parser";
import { assembleBluebook } from "@/lib/parsers/citation";

export const LLMOutputSchema = z.object({
  kind: z.enum(["FERC", "case"]),
  date_iso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  bluebook_citation: z.string(),
  confidence: z.number().min(0).max(1),
  extracted: z.object({
    reporter: z.string().nullable(),
    volume: z.string().nullable(),
    page_or_para: z.string().nullable(),
    court: z.string().nullable(),
    year: z.string().nullable(),
    docket_or_order: z.string().nullable(),
  }),
  notes: z.string().optional().default("")
});

export type LLMOutput = z.infer<typeof LLMOutputSchema>;

function buildFromHeuristics(snippet: string): LLMOutput {
  const dateRes = detectDecisionDate(snippet);
  const citeRes = assembleBluebook(snippet);
  const date_iso = dateRes.dateISO || new Date(0).toISOString().slice(0, 10);
  const kind = (citeRes.kind || "case") as "FERC" | "case";
  const bluebook_citation = citeRes.citation || "Unknown";
  const confidence = Math.min(Math.max((dateRes.confidence || 0) * 0.9, 0.4), 0.8);
  return {
    kind,
    date_iso,
    bluebook_citation,
    confidence,
    extracted: {
      reporter: (citeRes.tokens as any).reporter ?? null,
      volume: (citeRes.tokens as any).volume ?? null,
      page_or_para: (citeRes.tokens as any).page_or_para ?? null,
      court: (citeRes.tokens as any).court ?? null,
      year: (citeRes.tokens as any).year ?? null,
      docket_or_order: (citeRes.tokens as any).docket_or_order ?? null,
    },
    notes: "mock-heuristics"
  };
}

export async function normalizeWithLLM(snippet: string): Promise<LLMOutput> {
  const env = (globalThis as any).process?.env ?? {};
  const useMock = env.LLM_MOCK === "1" || env.E2E_TEST === "1" || env.LLM_DISABLE === "1" || !env.OPENAI_API_KEY;
  if (useMock) {
    return buildFromHeuristics(snippet);
  }

  // Lazy init to avoid requiring API key in tests
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  // Autodetect SDK and model: using OpenAI SDK v4 with model 'gpt-5-mini' if available; fallback 'gpt-4o-mini'
  const model = env.OPENAI_MODEL || "gpt-5-mini"; // adjust if not available
  const system = `You are a legal citation normalizer. Return ONLY strict JSON matching the provided schema.`;
  const user = `Raw text snippet (<=30k chars):\n\n${snippet.slice(0, 30000)}\n\nReturn JSON with keys: kind, date_iso, bluebook_citation, confidence, extracted{reporter,volume,page_or_para,court,year,docket_or_order}, notes. If uncertain set confidence < 0.7 and include two alternative citation candidates in notes.`;

  const resp = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0,
    response_format: { type: "json_object" as any }
  });
  const content = resp.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);
  return LLMOutputSchema.parse(parsed);
}
