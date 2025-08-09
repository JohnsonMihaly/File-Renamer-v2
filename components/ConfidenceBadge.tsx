export function ConfidenceBadge({ value }: { value: number | null | undefined }) {
  const v = typeof value === 'number' ? value : 0;
  const color = v >= 0.9 ? 'bg-green-100 text-green-800' : v >= 0.7 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
  const label = v >= 0.9 ? 'High' : v >= 0.7 ? 'Medium' : 'Low';
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${color}`} aria-label={`Confidence ${label}`}>{(v*100).toFixed(0)}%</span>
  );
}
