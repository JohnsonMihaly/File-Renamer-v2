import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { ReviewPatchSchema } from "@/lib/types";

export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  const body = await _.json();
  const parsed = ReviewPatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { date_iso, bluebook_citation } = parsed.data as any;
  db.prepare(`UPDATE files SET proposed_date = ?, proposed_citation = ?, status = 'parsed', updated_at = ? WHERE id = ?`)
    .run(date_iso, bluebook_citation, new Date().toISOString(), id);
  return NextResponse.json({ ok: true });
}
