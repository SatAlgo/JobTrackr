import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUSES } from "@/constants/statuses";
import ApplicationCard from "./ApplicationCard";

function Column({ status, items, handlers }) {
  const [over, setOver] = useState(false);
  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    const app = items.all.find((a) => a.id === e.dataTransfer.getData("text/plain"));
    if (app) handlers.onStatusChange(app, status.id);
  };
  return (
    <div
      data-testid={`kanban-column-${status.id}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={`rounded-xl border p-3 min-h-[320px] lg:min-h-[520px] space-y-3 transition-colors ${over ? "border-zinc-900 bg-zinc-100" : "border-border/70 bg-zinc-100/60"}`}
    >
      <div className="flex items-center justify-between px-1 pt-1">
        <span className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2 w-2 rounded-full ${status.dot}`} />{status.label}</span>
        <span className="font-mono-num text-xs text-muted-foreground" data-testid={`kanban-column-count-${status.id}`}>{items.mine.length}</span>
      </div>
      {items.mine.map((app) => <ApplicationCard key={app.id} app={app} {...handlers} />)}
      {items.mine.length === 0 && <p className="text-xs text-muted-foreground px-1 py-6 text-center border border-dashed border-border rounded-lg">Drop here</p>}
    </div>
  );
}

export default function KanbanBoard({ items, loading, ...handlers }) {
  if (loading && items.length === 0) {
    return <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">{STATUSES.map((s) => <Skeleton key={s.id} className="h-80 rounded-xl" />)}</div>;
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 pb-6" data-testid="kanban-pipeline-board">
      {STATUSES.map((s) => (
        <Column key={s.id} status={s} items={{ all: items, mine: items.filter((a) => a.status === s.id) }} handlers={handlers} />
      ))}
    </div>
  );
}
