import Link from "next/link";

export default function BatchesIndex() {
  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Recent Batches</h1>
      <p className="text-gray-600">After you upload, your batches will appear here with status and links.</p>
      <Link href="/" className="text-blue-600 underline">Back to Upload</Link>
    </main>
  );
}
