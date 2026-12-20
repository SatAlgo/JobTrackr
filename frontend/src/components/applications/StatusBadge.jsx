import { STATUS_MAP } from "@/constants/statuses";

export default function StatusBadge({ status, testId }) {
  const s = STATUS_MAP[status];
  if (!s) return null;
  return (
    <span data-testid={testId} className={`px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${s.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label}
    </span>
  );
}
