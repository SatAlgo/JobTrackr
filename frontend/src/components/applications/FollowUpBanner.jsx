import { BellRing } from "lucide-react";
import { followUpState } from "@/constants/statuses";

// Banner listing applications whose follow-up is due today or overdue.
export default function FollowUpBanner({ items, onOpen }) {
  const due = items.filter((a) => ["today", "overdue"].includes(followUpState(a)));
  if (due.length === 0) return null;
  return (
    <div className="rise flex flex-wrap items-center gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50" data-testid="follow-up-due-banner">
      <BellRing className="h-4 w-4 text-amber-700" />
      <span className="text-sm font-medium text-amber-900" data-testid="follow-up-due-count">
        {due.length} follow-up{due.length > 1 ? "s" : ""} due
      </span>
      <div className="flex flex-wrap gap-2">
        {due.map((a) => (
          <button
            key={a.id}
            onClick={() => onOpen(a)}
            className={`text-xs px-2.5 py-1 rounded-full border bg-white hover:bg-amber-100 transition-colors ${followUpState(a) === "overdue" ? "border-rose-300 text-rose-700" : "border-amber-300 text-amber-900"}`}
            data-testid={`follow-up-due-item-${a.id}`}
          >
            {a.company} · {a.position}
          </button>
        ))}
      </div>
    </div>
  );
}
