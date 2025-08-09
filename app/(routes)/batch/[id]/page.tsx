import BatchClient from "@/components/BatchClient";
import { Suspense } from "react";

export default function BatchDetailPage({ params }: { params: { id: string } }) {
  return (
    <main className="max-w-7xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Batch {params.id}</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <BatchClient batchId={params.id} />
      </Suspense>
    </main>
  );
}
