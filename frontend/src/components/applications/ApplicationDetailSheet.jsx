import { ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { STATUS_MAP, formatDate, followUpState } from "@/constants/statuses";
import StatusBadge from "./StatusBadge";
import InterviewChecklist from "./InterviewChecklist";
import FollowUpBadge, { StaleBadge } from "./FollowUpBadge";

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2 border-b border-border/60 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-right">{children || "-"}</span>
  </div>
);

export default function ApplicationDetailSheet({ app, onClose, onEdit, onSaveInterviews }) {
  return (
    <Sheet open={Boolean(app)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto" data-testid="application-detail-dialog">
        {app && (
          <div className="space-y-8">
            <SheetHeader className="text-left space-y-2">
              <StatusBadge status={app.status} testId="app-item-status-badge" />
              <StaleBadge app={app} />
              <SheetTitle className="font-display text-3xl tracking-tight">{app.company}</SheetTitle>
              <SheetDescription className="text-base">{app.position}</SheetDescription>
            </SheetHeader>

            <div>
              <Row label="Location">{app.location}</Row>
              <Row label="Salary"><span className="font-mono-num">{app.salaryRange}</span></Row>
              <Row label="Applied">{app.appliedDate && formatDate(app.appliedDate)}</Row>
              <Row label="Follow-up">{app.followUpDate && (followUpState(app) ? <FollowUpBadge app={app} /> : formatDate(app.followUpDate))}</Row>
              <Row label="Added">{formatDate(app.createdAt)}</Row>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => onEdit(app)} data-testid="detail-edit-button"><Pencil className="h-4 w-4 mr-1" /> Edit</Button>
              {app.jobUrl && (
                <Button asChild variant="outline" className="rounded-full">
                  <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" data-testid="external-job-listing-link"><ExternalLink className="h-4 w-4 mr-1" /> Job posting</a>
                </Button>
              )}
            </div>

            <InterviewChecklist app={app} onSave={onSaveInterviews} />

            {app.notes && (
              <div className="space-y-2">
                <p className="eyebrow">Notes</p>
                <p className="text-sm whitespace-pre-wrap leading-relaxed" data-testid="detail-notes">{app.notes}</p>
              </div>
            )}

            <div className="space-y-3">
              <p className="eyebrow">Status history</p>
              <ol className="border-l-2 border-border/60 pl-6 ml-2 space-y-5" data-testid="status-history-timeline">
                {[...app.statusHistory].reverse().map((h, i) => (
                  <li key={`${h.status}-${h.changedAt}`} className="relative" data-testid={`timeline-step-${i}`}>
                    <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-background ${STATUS_MAP[h.status]?.dot}`} />
                    <p className="text-sm font-medium">{STATUS_MAP[h.status]?.label}</p>
                    <p className="text-xs text-muted-foreground font-mono-num">{new Date(h.changedAt).toLocaleString()}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
