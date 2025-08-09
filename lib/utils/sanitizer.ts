export function sanitizeFilename(input: string): string {
  // Strip forbidden Windows chars: \\/:*?"<>| and control chars
  const stripped = input.replace(/[\\/:*?"<>|\x00-\x1F]/g, " ").replace(/\s+/g, " ").trim();
  // Collapse multiple commas/spaces
  const compact = stripped.replace(/\s*,\s*/g, ", ").replace(/,+/g, ",").replace(/,\s*,/g, ", ");
  // Limit length
  return compact.slice(0, 200);
}

export function formatDateForFilename(dateISO: string): string {
  const d = new Date(dateISO);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
}
