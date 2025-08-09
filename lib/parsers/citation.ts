export type CitationResult = {
  kind: "FERC" | "case" | null;
  citation: string | null;
  tokens: Partial<{ reporter: string; volume: string; page_or_para: string; court: string; year: string; docket_or_order: string; }>;
  confidence: number;
  strategy: string;
};

const fercRe = /(\d+)\s+FERC\s+¶\s+([0-9,]+)/i;
const fercOrder = /Order\s+No\.\s*([A-Za-z0-9-]+)/i;

// Allow reporters with digits (e.g., F.3d), periods, spaces; capture optional pincite; court group non-greedy
const caseRe = /([\w .,&'-]+ v\. [\w .,&'-]+),\s*(\d+)\s+([A-Z][A-Za-z0-9. ]+)\s+(\d+)(?:,\s*(\d+))?\s*\(([^)]+?)\s+(\d{4})\)/;

export function assembleBluebook(text: string): CitationResult {
  // Try FERC official reporter
  let m = fercRe.exec(text);
  if (m) {
    const volume = m[1];
    const para = m[2];
    const yearMatch = /(\(\d{4}\))/.exec(text);
    const year = yearMatch ? yearMatch[0].replace(/\D/g, "") : undefined;
    const citation = `${volume} FERC ¶ ${para}${year ? ` (${year})` : ""}`;
    return { kind: "FERC", citation, tokens: { reporter: "FERC", volume, page_or_para: para, year }, confidence: 0.9, strategy: "ferc-reporter" };
  }
  // FERC short form with Order No.
  m = fercOrder.exec(text);
  if (m) {
    const ord = m[1];
    const yearMatch = /\(?(\d{4})\)?/.exec(text);
    const year = yearMatch ? yearMatch[1] : undefined;
    const citation = `Order No. ${ord}, FERC${year ? ` (${year})` : ""}`;
    return { kind: "FERC", citation, tokens: { reporter: "FERC", docket_or_order: ord, year }, confidence: 0.7, strategy: "ferc-order" };
  }

  // General case reporter
  m = caseRe.exec(text);
  if (m) {
    const parties = m[1];
    const volume = m[2];
    const reporter = (m[3] || "").trim();
    const firstPage = m[4];
    const pin = m[5];
    const court = (m[6] || "").trim();
    const year = m[7];
    const citation = `${parties}, ${volume} ${reporter} ${firstPage}${pin ? `, ${pin}` : ""} (${court} ${year})`;
    return { kind: "case", citation, tokens: { reporter, volume, page_or_para: firstPage, court, year }, confidence: 0.9, strategy: "case-reporter" };
  }

  // Fallback
  return { kind: null, citation: null, tokens: {}, confidence: 0.3, strategy: "none" };
}
