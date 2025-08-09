import { NextResponse } from "next/server";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  // Deprecated in favor of GET /api/batch/:id/download
  return NextResponse.json({ ok: true });
}
