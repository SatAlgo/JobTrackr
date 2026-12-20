import { Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, followUpState, staleDays } from "@/constants/statuses";
import FollowUpBadge, { StaleBadge } from "./FollowUpBadge";
import { RowActions, StatusPicker } from "./ApplicationCard";

export default function ApplicationsTable({ items, loading, ...handlers }) {
  if (loading && items.length === 0) return <Skeleton className="h-72 rounded-xl" />;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 border border-dashed border-border rounded-xl text-muted-foreground" data-testid="applications-empty-state">
        <Inbox className="h-6 w-6" /> <p className="text-sm">No applications match. Add one or clear your filters.</p>
      </div>
    );
  }
  return (
    <div className="bg-card border border-border rounded-xl overflow-x-auto" data-testid="applications-table">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Position</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden md:table-cell">Salary</TableHead>
            <TableHead>Applied</TableHead>
            <TableHead>Follow-up</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((app) => (
            <TableRow key={app.id} className="cursor-pointer" onClick={() => handlers.onOpen(app)} data-testid={`table-row-${app.id}`}>
              <TableCell className="font-semibold">{app.company}</TableCell>
              <TableCell>{app.position}</TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground">{app.location || "-"}</TableCell>
              <TableCell className="hidden md:table-cell font-mono-num text-xs">{app.salaryRange || "-"}</TableCell>
              <TableCell className="font-mono-num text-xs whitespace-nowrap">{formatDate(app.appliedDate)}</TableCell>
              <TableCell className="whitespace-nowrap">
                {followUpState(app) ? <FollowUpBadge app={app} /> : staleDays(app) !== null ? <StaleBadge app={app} /> : <span className="font-mono-num text-xs">{formatDate(app.followUpDate)}</span>}
              </TableCell>
              <TableCell className="min-w-[150px]"><StatusPicker app={app} onStatusChange={handlers.onStatusChange} /></TableCell>
              <TableCell><RowActions app={app} {...handlers} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
