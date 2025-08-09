import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  const batch = db.prepare("SELECT * FROM batches WHERE id = ?").get(id);
  const files = db.prepare("SELECT * FROM files WHERE batch_id = ?").all(id);
  return NextResponse.json({ batch, files });
}
