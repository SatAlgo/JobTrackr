import { useState } from "react";
import { ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/constants/statuses";

const clean = (list) => list.map(({ round, date, questions, thankYouSent }) => ({
  round, date: date ? date.slice(0, 10) : null, questions: questions || "", thankYouSent: Boolean(thankYouSent),
}));

function RoundItem({ item, index, onChange, onRemove, busy }) {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState(item.questions || "");
  return (
    <li className="border border-border rounded-lg p-3 space-y-2" data-testid={`interview-round-${index}`}>
      <div className="flex items-center gap-3">
        <Checkbox
          checked={item.thankYouSent}
          onCheckedChange={(v) => onChange({ thankYouSent: Boolean(v) })}
          disabled={busy}
          aria-label="Thank-you note sent"
          data-testid={`interview-thank-you-checkbox-${index}`}
        />
        <button onClick={() => setOpen((o) => !o)} className="flex-1 text-left min-w-0" data-testid={`interview-round-toggle-${index}`}>
          <p className="text-sm font-medium truncate">{item.round}</p>
          <p className="text-xs text-muted-foreground">
            {item.date ? formatDate(item.date) : "No date"} · {item.thankYouSent ? "Thank-you sent" : "Thank-you not sent"}
          </p>
        </button>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        <button onClick={onRemove} disabled={busy} className="p-1 rounded hover:bg-rose-50 text-rose-600" aria-label="Remove round" data-testid={`interview-remove-button-${index}`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {open && (
        <div className="space-y-2 pt-1">
          <Textarea rows={3} value={questions} onChange={(e) => setQuestions(e.target.value)} maxLength={2000} placeholder="Questions they asked, what went well, what to prepare next..." data-testid={`interview-questions-textarea-${index}`} />
          <Button size="sm" variant="outline" className="rounded-full" disabled={busy || questions === (item.questions || "")} onClick={() => onChange({ questions })} data-testid={`interview-questions-save-${index}`}>
            Save notes
          </Button>
        </div>
      )}
    </li>
  );
}

export default function InterviewChecklist({ app, onSave }) {
  const [round, setRound] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const list = app.interviews || [];

  const save = async (next) => {
    setBusy(true);
    const res = await onSave(app.id, clean(next));
    setBusy(false);
    return res.ok;
  };
  const add = async (e) => {
    e.preventDefault();
    if (!round.trim()) return;
    if (await save([...list, { round: round.trim(), date: date || null, questions: "", thankYouSent: false }])) { setRound(""); setDate(""); }
  };

  return (
    <div className="space-y-3" data-testid="interview-checklist">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Interview rounds</p>
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      </div>
      {list.length === 0 && <p className="text-sm text-muted-foreground">No rounds yet. Log each interview, the questions asked and whether you sent a thank-you.</p>}
      <ul className="space-y-2">
        {list.map((item, i) => (
          <RoundItem
            key={`${i}-${item.round}`}
            item={item}
            index={i}
            busy={busy}
            onChange={(patch) => save(list.map((x, j) => (j === i ? { ...x, ...patch } : x)))}
            onRemove={() => save(list.filter((_, j) => j !== i))}
          />
        ))}
      </ul>
      {list.length < 20 && (
        <form onSubmit={add} className="flex gap-2">
          <Input value={round} onChange={(e) => setRound(e.target.value)} placeholder="e.g. Phone screen" maxLength={80} className="flex-1" data-testid="interview-new-round-input" />
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-36" data-testid="interview-new-date-input" />
          <Button type="submit" size="icon" disabled={busy || !round.trim()} aria-label="Add round" data-testid="interview-add-round-button"><Plus className="h-4 w-4" /></Button>
        </form>
      )}
    </div>
  );
}
