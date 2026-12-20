import { Hourglass } from "lucide-react";
import { STALE_AFTER_DAYS, staleDays } from "@/constants/statuses";

// Nudge listing applied-stage apps with no reply for 2+ weeks.
export default function StaleBanner({ items, onOpen }) {
  const stale = items.map((a) => ({ app: a, days: staleDays(a) })).filter((x) => x.days !== null).sort((a, b) => b.days - a.days);
  if (stale.length === 0) return null;
  return (
    <div className="rise flex flex-wrap items-center gap-3 p-4 rounded-xl border border-orange-200 bg-orange-50" data-testid="stale-applications-banner">
      <Hourglass className="h-4 w-4 text-orange-700" />
      <span className="text-sm font-medium text-orange-900" data-testid="stale-applications-count">
        {stale.length} application{stale.length > 1 ? "s" : ""} with no reply in {STALE_AFTER_DAYS}+ days - time to chase
      </span>
      <div className="flex flex-wrap gap-2">
        {stale.map(({ app, days }) => (
          <button
            key={app.id}
            onClick={() => onOpen(app)}
            className="text-xs px-2.5 py-1 rounded-full border border-orange-300 bg-white text-orange-900 hover:bg-orange-100 transition-colors"
            data-testid={`stale-item-${app.id}`}
          >
            {app.company} · {days}d
          </button>
        ))}
      </div>
    </div>
  );
}
