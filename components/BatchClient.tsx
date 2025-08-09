"use client";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ConfidenceBadge } from './ConfidenceBadge';

export default function BatchClient({ batchId }: { batchId: string }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<{ date_iso: string; bluebook_citation: string }>({ date_iso: '', bluebook_citation: '' });

  const batchQuery = useQuery({
    queryKey: ['batch', batchId],
    queryFn: async () => {
      const r = await fetch(`/api/batch/${batchId}`);
      if (!r.ok) throw new Error('Failed');
      return r.json();
    },
    refetchInterval: 2000,
  });

  const parseMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch('/api/parse', { method: 'POST', body: JSON.stringify({ batchId }), headers: { 'Content-Type': 'application/json' } });
      if (!r.ok) throw new Error('parse failed');
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['batch', batchId] }),
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, date_iso, bluebook_citation }: { id: string; date_iso: string; bluebook_citation: string }) => {
      const r = await fetch(`/api/review/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date_iso, bluebook_citation }) });
      if (!r.ok) throw new Error('review failed');
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['batch', batchId] }),
  });

  if (batchQuery.isLoading) return <p role="status" aria-live="polite">Loading…</p>;
  if (batchQuery.isError) return <p role="alert">Error loading batch.</p>;

  const files = (batchQuery.data?.files as any[]) || [];

  const parseNow = async () => {
    setBusy(true);
    await parseMutation.mutateAsync();
    setBusy(false);
  };

  const renameAndDownload = async () => {
    window.location.href = `/api/batch/${batchId}/download`;
  };

  const startEdit = (f: any) => {
    setEditingId(f.id);
    setForm({ date_iso: f.proposed_date || '', bluebook_citation: f.proposed_citation || '' });
  };
  const cancelEdit = () => { setEditingId(null); };
  const saveEdit = async (id: string) => {
    if (!form.date_iso || !form.bluebook_citation) return;
    await reviewMutation.mutateAsync({ id, date_iso: form.date_iso, bluebook_citation: form.bluebook_citation });
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button aria-label="Parse batch" disabled={busy} onClick={parseNow} className="px-3 py-2 bg-blue-600 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-400">
          {busy ? 'Parsing…' : 'Parse'}
        </button>
        <button aria-label="Rename and download zip" onClick={renameAndDownload} className="px-3 py-2 bg-green-600 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-400">Rename & Download ZIP</button>
      </div>
      <div className="overflow-auto border rounded" role="region" aria-label="Files table">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 bg-gray-100">
            <tr>
              <th scope="col" className="text-left p-2">Original</th>
              <th scope="col" className="text-left p-2">Proposed Date</th>
              <th scope="col" className="text-left p-2">Proposed Citation</th>
              <th scope="col" className="text-left p-2">Confidence</th>
              <th scope="col" className="text-left p-2">Status</th>
              <th scope="col" className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map(f => (
              <tr key={f.id} className="border-t align-top">
                <td className="p-2 whitespace-nowrap">{f.original_name}</td>
                <td className="p-2 w-48">
                  {editingId === f.id ? (
                    <input
                      aria-label="Decision date"
                      placeholder="YYYY-MM-DD"
                      value={form.date_iso}
                      onChange={(e) => setForm(s => ({ ...s, date_iso: e.target.value }))}
                      className="w-full px-2 py-1 border rounded"
                    />
                  ) : (
                    f.proposed_date || '-'
                  )}
                </td>
                <td className="p-2">
                  {editingId === f.id ? (
                    <textarea
                      aria-label="Bluebook citation"
                      rows={2}
                      value={form.bluebook_citation}
                      onChange={(e) => setForm(s => ({ ...s, bluebook_citation: e.target.value }))}
                      className="w-full px-2 py-1 border rounded"
                    />
                  ) : (
                    f.proposed_citation || '-'
                  )}
                </td>
                <td className="p-2"><ConfidenceBadge value={f.confidence} /></td>
                <td className="p-2 whitespace-nowrap">{f.status}</td>
                <td className="p-2 whitespace-nowrap">
                  {editingId === f.id ? (
                    <div className="flex items-center gap-2">
                      <button onClick={() => saveEdit(f.id)} className="px-2 py-1 bg-blue-600 text-white rounded" aria-label={`Save ${f.original_name}`}>Save</button>
                      <button onClick={cancelEdit} className="px-2 py-1 bg-gray-200 rounded" aria-label={`Cancel ${f.original_name}`}>Cancel</button>
                    </div>
                  ) : (
                    <button className="px-2 py-1 text-blue-700 underline focus:outline-none focus:ring-2 focus:ring-blue-400" onClick={() => startEdit(f)} aria-label={`Edit ${f.original_name}`}>Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
