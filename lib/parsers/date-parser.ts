import { parse } from "date-fns";

export type DateParseResult = {
  dateISO: string | null;
  candidates: string[];
  confidence: number; // 0..1
  strategy: string;
};

const dateRegexes: RegExp[] = [
  /(Issued|Decided|Filed|Order Date)\s*[:\-]?\s*([A-Z][a-z]+\.?\s+\d{1,2},\s+\d{4})/,
  /([A-Z][a-z]+\.?\s+\d{1,2},\s+\d{4})/
];

export function detectDecisionDate(text: string): DateParseResult {
  const firstThreePages = text.split(/\f+/g).slice(0, 3).join("\n");
  const candidates: string[] = [];
  for (const re of dateRegexes) {
    const m = re.exec(firstThreePages);
    if (m) candidates.push(m[2] ?? m[1]);
  }
  let dateISO: string | null = null;
  let confidence = 0;
  if (candidates.length) {
    for (const c of candidates) {
      const normalized = c.replace(/\./g, ""); // allow "Sept." style
      const tryFormats = ["MMMM d, yyyy", "MMM d, yyyy"];
      for (const fmt of tryFormats) {
        try {
          const d = parse(normalized, fmt, new Date());
          if (!isNaN(d.getTime())) {
            dateISO = d.toISOString().slice(0, 10);
            confidence = fmt === "MMMM d, yyyy" ? 0.9 : 0.8;
            break;
          }
        } catch {}
      }
      if (dateISO) break;
    }
  }
  return { dateISO, candidates, confidence, strategy: "regex-first-three-pages" };
}
