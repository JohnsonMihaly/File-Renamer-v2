import { sanitizeFilename } from "./sanitizer";
import { formatDateForFilename } from "./sanitizer";

export function buildNewFilename(dateISO: string, citation: string, ext: string): string {
  const ymd = formatDateForFilename(dateISO);
  // Strip commas only if extraneous, preserve essential commas in Bluebook by allowing them but removing duplicates
  const cleanedCite = citation.replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").trim();
  const base = `${ymd}, ${cleanedCite}`;
  return sanitizeFilename(base) + ext;
}
