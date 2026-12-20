import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATUSES } from "@/constants/statuses";

const STEPS = [
  "Add a role you're interested in or already applied for",
  "Drag it across the board as you hear back",
  "Set a follow-up date so nothing slips through",
];

export default function EmptyBoard({ onAdd }) {
  return (
    <section className="rise relative overflow-hidden rounded-2xl border border-dashed border-border bg-card px-6 py-14 sm:px-12 text-center" data-testid="empty-board-guide">
      <div className="mx-auto max-w-lg space-y-6">
        <div className="mx-auto h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
          <ClipboardList className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Your board is empty - let's fix that</h2>
          <p className="text-muted-foreground">Track every application in one place, from first interest to offer.</p>
        </div>
        <ol className="text-left space-y-2 max-w-sm mx-auto">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm">
              <span className="font-mono-num text-xs h-5 w-5 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <Button onClick={onAdd} className="rounded-full px-6 active:scale-[0.98] transition-transform" data-testid="empty-board-add-first-button">
          <Plus className="h-4 w-4 mr-1" /> Add your first application
        </Button>
        <div className="flex justify-center gap-2 pt-2">
          {STATUSES.map((s) => <span key={s.id} className={`h-1.5 w-8 rounded-full ${s.bar} opacity-60`} />)}
        </div>
      </div>
    </section>
  );
}
