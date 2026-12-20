import { BellRing, Hourglass, Mail } from "lucide-react";
import { followUpState, formatDate, pendingThankYous, staleDays } from "@/constants/statuses";

const STYLES = {
  overdue: { cls: "bg-rose-50 text-rose-700", label: "Overdue" },
  today: { cls: "bg-amber-50 text-amber-800", label: "Follow up today" },
  upcoming: { cls: "bg-secondary text-muted-foreground", label: "Follow up" },
};

export const FOLLOW_UP_RING = { overdue: "ring-2 ring-rose-300", today: "ring-2 ring-amber-300", stale: "ring-2 ring-orange-200" };

export function StaleBadge({ app }) {
  const days = staleDays(app);
  if (days === null) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-700" data-testid={`stale-badge-${app.id}`}>
      <Hourglass className="h-3 w-3" /> No reply · {days} days
    </span>
  );
}

export function ThankYouBadge({ app }) {
  const pending = pendingThankYous(app);
  if (pending === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700" data-testid={`thank-you-pending-badge-${app.id}`}>
      <Mail className="h-3 w-3" /> {pending} thank-you{pending > 1 ? "s" : ""} to send
    </span>
  );
}

export default function FollowUpBadge({ app }) {
  const state = followUpState(app);
  if (!state) return null;
  const { cls, label } = STYLES[state];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cls}`} data-testid={`follow-up-badge-${state}`}>
      <BellRing className="h-3 w-3" /> {label}{state !== "today" && ` · ${formatDate(app.followUpDate)}`}
    </span>
  );
}
