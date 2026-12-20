import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUSES, localTodayISO } from "@/constants/statuses";

const EMPTY = { company: "", position: "", location: "", jobUrl: "", status: "applied", appliedDate: "", followUpDate: "", salaryRange: "", notes: "" };
const DATE_KEYS = ["appliedDate", "followUpDate"];
const URL_RX = /^https?:\/\/[^\s.]+\.[^\s]+$/i;

const toForm = (app) =>
  app
    ? {
        ...EMPTY,
        ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, app[k] ?? ""])),
        ...Object.fromEntries(DATE_KEYS.map((k) => [k, app[k] ? app[k].slice(0, 10) : ""])),
      }
    : { ...EMPTY, appliedDate: localTodayISO() };
const withNullDates = (f) => ({ ...f, ...Object.fromEntries(DATE_KEYS.map((k) => [k, f[k] || null])) });

// Mirrors the API's zod rules so users get instant feedback; the server stays the source of truth.
export function validate(form) {
  const errors = {};
  if (!form.company.trim()) errors.company = "Company is required";
  if (!form.position.trim()) errors.position = "Position is required";
  if (form.jobUrl.trim() && !URL_RX.test(form.jobUrl.trim())) errors.jobUrl = "Job URL must be a valid http(s) URL";
  if (form.notes.length > 5000) errors.notes = "Notes must be at most 5000 characters";
  return errors;
}

const Field = ({ id, label, error, children }) => (
  <div className="space-y-1.5">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {error && <p className="text-xs text-rose-600" data-testid={`form-error-${id}`}>{error}</p>}
  </div>
);

export default function ApplicationFormDialog({ open, app, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (open) { setForm(toForm(app)); setErrors({}); } }, [open, app]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));
  // Picking "Applied" with no date yet fills in today; the user can still change it.
  const setStatus = (status) => setForm((f) => {
    if (status === "applied" && !f.appliedDate) return { ...f, status, appliedDate: localTodayISO() };
    if (status === "wishlist" && !app) return { ...f, status, appliedDate: "" };
    return { ...f, status };
  });
  const inputCls = (key) => (errors[key] ? "border-rose-500 focus-visible:ring-rose-500" : "");

  const submit = async (e) => {
    e.preventDefault();
    const clientErrors = validate(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;
    setSaving(true);
    const body = withNullDates(form);
    // On edit send only changed fields, so a stale form can't overwrite newer data in untouched fields.
    const original = app && withNullDates(toForm(app));
    const payload = original ? Object.fromEntries(Object.entries(body).filter(([k, v]) => v !== original[k])) : body;
    if (original && Object.keys(payload).length === 0) { setSaving(false); return onClose(); }
    const res = await onSubmit(payload);
    setSaving(false);
    if (res.ok) onClose();
    else setErrors(res.fieldErrors || {});
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl rounded-2xl max-h-[90vh] overflow-y-auto" data-testid="application-form-dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{app ? "Edit application" : "New application"}</DialogTitle>
          <DialogDescription>Company and position are required. Everything else is optional.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field id="company" label="Company *" error={errors.company}>
              <Input id="company" value={form.company} onChange={set("company")} className={inputCls("company")} data-testid="form-company-name-input" maxLength={120} />
            </Field>
            <Field id="position" label="Position *" error={errors.position}>
              <Input id="position" value={form.position} onChange={set("position")} className={inputCls("position")} data-testid="form-position-title-input" maxLength={120} />
            </Field>
            <Field id="location" label="Location" error={errors.location}>
              <Input id="location" value={form.location} onChange={set("location")} placeholder="Remote, Berlin..." data-testid="form-location-input" maxLength={120} />
            </Field>
            <Field id="salaryRange" label="Salary range" error={errors.salaryRange}>
              <Input id="salaryRange" value={form.salaryRange} onChange={set("salaryRange")} placeholder="$90k - $110k" data-testid="form-salary-range-input" maxLength={60} />
            </Field>
            <Field id="status" label="Status" error={errors.status}>
              <Select value={form.status} onValueChange={setStatus}>
                <SelectTrigger id="status" data-testid="form-status-select"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="appliedDate" label="Applied date" error={errors.appliedDate}>
              <Input id="appliedDate" type="date" value={form.appliedDate} onChange={set("appliedDate")} data-testid="form-applied-date-input" />
            </Field>
          </div>
          <Field id="followUpDate" label="Follow-up date" error={errors.followUpDate}>
            <Input id="followUpDate" type="date" value={form.followUpDate} onChange={set("followUpDate")} data-testid="form-follow-up-date-input" />
            <p className="text-xs text-muted-foreground">We'll highlight this application on the day you should check in.</p>
          </Field>
          <Field id="jobUrl" label="Job posting URL" error={errors.jobUrl}>
            <Input id="jobUrl" value={form.jobUrl} onChange={set("jobUrl")} placeholder="https://..." className={inputCls("jobUrl")} data-testid="form-job-url-input" />
          </Field>
          <Field id="notes" label="Notes" error={errors.notes}>
            <Textarea id="notes" rows={4} value={form.notes} onChange={set("notes")} placeholder="Recruiter name, next steps, interview prep..." data-testid="form-notes-textarea" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} data-testid="form-cancel-button">Cancel</Button>
            <Button type="submit" disabled={saving} className="rounded-full min-w-32" data-testid="form-submit-application-button">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : app ? "Save changes" : "Add application"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
