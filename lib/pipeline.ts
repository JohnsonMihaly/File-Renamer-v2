import path from "path";
import fs from "fs";
import { db } from "@/lib/db/client";
import { extractText } from "@/lib/parsers/text-extract";
import { detectDecisionDate } from "@/lib/parsers/date-parser";
import { assembleBluebook } from "@/lib/parsers/citation";
import { normalizeWithLLM } from "@/lib/llm/normalize";

export type PipelineResult = {
  dateISO: string | null;
  citation: string | null;
  confidence: number;
  ocrUsed: boolean;
  notes?: string;
};

const SIZE_OCR_THRESHOLD = 500_000; // 500KB

export async function runParsePipeline(batchId: string, fileRow: any): Promise<PipelineResult> {
  const DATA_DIR = process.env.DATA_DIR || "/data";
  const filePath = path.join(DATA_DIR, "uploads", batchId, fileRow.original_name);
  const stat = await fs.promises.stat(filePath);
  const extracted = await extractText(filePath, fileRow.mime);

  let ocrUsed = false;
  let text = extracted.text;
  const notes: string[] = [];

  if (text.trim().length < 1000 && stat.size > SIZE_OCR_THRESHOLD) {
    // TODO: Attempt OCR with tesseract.js. For now, flag low-confidence and continue.
    ocrUsed = true;
    notes.push("ocr-flag");
  }

  const dateRes = detectDecisionDate(text);
  const citeRes = assembleBluebook(text);

  let dateISO = dateRes.dateISO;
  let citation = citeRes.citation;
  let confidence = Math.min(
    dateRes.confidence || 0,
    citeRes.confidence || 0
  );

  // Decide whether LLM fallback is permitted
  const env = (globalThis as any).process?.env ?? {};
  const hasLLM = !!env.OPENAI_API_KEY && env.LLM_DISABLE !== "1";

  if (hasLLM && (!dateISO || !citation || confidence < 0.7)) {
    // Build snippet: first 3 pages + lines containing terms
    const pages = (extracted.pageTexts || text.split(/\f+/g));
    const firstPages = pages.slice(0, 3).join("\n\n");
    const lines = text.split(/\n+/);
    const extra = lines.filter(l => /(FERC ¶|\bv\.|Decided|Issued)/i.test(l)).slice(0, 50).join("\n");
    const snippet = `${firstPages}\n\n---
${extra}`;
    try {
      const out = await normalizeWithLLM(snippet);
      dateISO = out.date_iso || dateISO;
      citation = out.bluebook_citation || citation;
      confidence = Math.max(confidence, out.confidence || 0.6);
      notes.push("llm-normalized");
    } catch (e) {
      // Swallow LLM errors; keep deterministic results
      notes.push("llm-error");
    }
  }

  return { dateISO: dateISO || null, citation: citation || null, confidence, ocrUsed, notes: notes.length ? notes.join(",") : undefined };
}
