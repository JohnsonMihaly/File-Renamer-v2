import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import { db } from "@/lib/db/client";
import { requireSession } from "@/lib/auth";
import { rateLimit } from "@/lib/utils/rate-limit";

export const dynamic = "force-dynamic";

const MAX_SIZE = 30 * 1024 * 1024; // 30MB
const ALLOWED = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
]);

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(session.user!.email || "anon")) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const form = await req.formData();
  const files = form.getAll("files");
  if (!files.length) return NextResponse.json({ error: "no_files" }, { status: 400 });

  const batchId = uuidv4();
  const created_at = new Date().toISOString();
  db.prepare("INSERT INTO batches (id, created_at, user_id) VALUES (?, ?, ?)").run(batchId, created_at, session.user!.email);

  const fileIds: string[] = [];
  const DATA_DIR = process.env.DATA_DIR || "/data";
  const batchDir = path.join(DATA_DIR, "uploads", batchId);
  fs.mkdirSync(batchDir, { recursive: true });

  const env = (globalThis as any).process?.env ?? {};
  const allowTxt = env.E2E_TEST === "1";
  const B: any = (globalThis as any).Buffer;

  for (const anyFile of files) {
    if (!(anyFile instanceof File)) continue;
    if (!(ALLOWED.has(anyFile.type) || (allowTxt && anyFile.type === "text/plain"))) continue;
    if (anyFile.size > MAX_SIZE) continue;
    const id = uuidv4();
    const arrayBuf = await anyFile.arrayBuffer();
    const buf = B.from(arrayBuf);
    const originalName = (anyFile as any).name || `upload-${id}`;
    const dest = path.join(batchDir, originalName);
    await fs.promises.writeFile(dest, buf);
    db.prepare(`INSERT INTO files (id, batch_id, original_name, mime, size, status, updated_at)
      VALUES (?, ?, ?, ?, ?, 'uploaded', ?)
    `).run(id, batchId, originalName, anyFile.type, anyFile.size, new Date().toISOString());
    fileIds.push(id);
  }

  return NextResponse.json({ batchId, fileIds });
}
