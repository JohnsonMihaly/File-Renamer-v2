import Link from "next/link";
import { FileDropzone } from "@/components/FileDropzone";

export default function HomePage() {
  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">FERC/Cases → Rename by [YYYYMMDD], [Bluebook Citation]</h1>
        <nav className="text-sm text-blue-700">
          <Link href="/batch" className="underline">Recent Batches</Link>
        </nav>
      </header>
      <section>
        <FileDropzone />
      </section>
    </main>
  );
}
