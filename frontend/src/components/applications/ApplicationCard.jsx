import { MapPin, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUSES, followUpState, staleDays } from "@/constants/statuses";
import FollowUpBadge, { FOLLOW_UP_RING, StaleBadge, ThankYouBadge } from "./FollowUpBadge";

export function StatusPicker({ app, onStatusChange, className = "" }) {
  return (
    <Select value={app.status} onValueChange={(v) => onStatusChange(app, v)}>
      <SelectTrigger className={`h-8 text-xs rounded-full ${className}`} data-testid={`quick-move-status-${app.id}`} onClick={(e) => e.stopPropagation()}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function RowActions({ app, onOpen, onEdit, onDelete }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="p-1.5 rounded-md hover:bg-secondary transition-colors" data-testid={`app-item-actions-${app.id}`} onClick={(e) => e.stopPropagation()} aria-label="Actions">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => onOpen(app)} data-testid={`app-item-view-details-button-${app.id}`}>View details</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(app)} data-testid={`app-item-edit-button-${app.id}`}>Edit</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDelete(app)} className="text-rose-600 focus:text-rose-600" data-testid={`app-item-delete-button-${app.id}`}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function ApplicationCard({ app, ...handlers }) {
  const ring = FOLLOW_UP_RING[followUpState(app)] || (staleDays(app) !== null ? FOLLOW_UP_RING.stale : "");
  return (
    <article
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", app.id)}
      onClick={() => handlers.onOpen(app)}
      data-testid={`kanban-card-${app.id}`}
      className={`group bg-card border border-border rounded-xl p-4 space-y-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-[transform,box-shadow] duration-200 ${ring}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display font-bold truncate" data-testid="app-item-company-name">{app.company}</p>
          <p className="text-sm text-muted-foreground truncate" data-testid="app-item-position-title">{app.position}</p>
        </div>
        <RowActions app={app} {...handlers} />
      </div>
      {(app.location || app.salaryRange) && (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {app.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{app.location}</span>}
          {app.salaryRange && <span className="font-mono-num px-1.5 rounded bg-secondary" data-testid="app-item-salary-badge">{app.salaryRange}</span>}
        </div>
      )}
      <FollowUpBadge app={app} />
      <StaleBadge app={app} />
      <ThankYouBadge app={app} />
      <StatusPicker app={app} onStatusChange={handlers.onStatusChange} className="w-full" />
    </article>
  );
}
