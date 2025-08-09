import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { runParsePipeline } from "@/lib/pipeline";
import { requireSession } from "@/lib/auth";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(session.user!.email || "anon")) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const { batchId } = await req.json();
  const files = db.prepare("SELECT * FROM files WHERE batch_id = ?").all(batchId);

  for (const fileRow of files) {
    try {
      const res = await runParsePipeline(batchId, fileRow);
      const status = res.dateISO ? (res.confidence >= 0.9 ? 'parsed' : 'needs_review') : 'needs_review';
      db.prepare(`UPDATE files SET extracted_json = ?, proposed_date = ?, proposed_citation = ?, confidence = ?, ocr_used = ?, status = ?, updated_at = ? WHERE id = ?`)
        .run(JSON.stringify(res), res.dateISO, res.citation, res.confidence, res.ocrUsed ? 1 : 0, status, new Date().toISOString(), fileRow.id);
    } catch (e) {
      db.prepare(`UPDATE files SET status = 'needs_review', updated_at = ? WHERE id = ?`).run(new Date().toISOString(), fileRow.id);
    }
  }

  return NextResponse.json({ ok: true });
}
