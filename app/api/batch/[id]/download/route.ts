import { NextResponse } from "next/server";
import archiver from "archiver";
import fs from "fs";
import path from "path";
import { db } from "@/lib/db/client";
import { buildNewFilename } from "@/lib/utils/bluebook";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  const files = db.prepare("SELECT * FROM files WHERE batch_id = ?").all(id);
  const DATA_DIR = process.env.DATA_DIR || "/data";
  const uploadDir = path.join(DATA_DIR, "uploads", id);
  const outDir = path.join(DATA_DIR, "batches", id);
  fs.mkdirSync(outDir, { recursive: true });

  const zipPath = path.join(outDir, `renamed.zip`);
  const output = fs.createWriteStream(zipPath);
  const archive = archiver("zip", { zlib: { level: 9 } });
  archive.pipe(output);

  for (const f of files) {
    if (!f.proposed_date) continue; // never rename without a date
    const ext = path.extname(f.original_name);
    const newName = buildNewFilename(f.proposed_date, f.proposed_citation || "", ext);
    const fp = path.join(uploadDir, f.original_name);
    archive.file(fp, { name: newName });
    db.prepare("UPDATE files SET status = 'renamed', updated_at = ? WHERE id = ?").run(new Date().toISOString(), f.id);
  }
  await archive.finalize();

  const stream = fs.createReadStream(zipPath);
  // @ts-ignore: NextResponse can stream a Readable
  return new NextResponse(stream as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${id}.zip"`,
    },
  });
}
