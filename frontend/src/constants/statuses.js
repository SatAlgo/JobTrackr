export const STATUSES = [
  { id: "wishlist", label: "Wishlist", pill: "bg-slate-100 text-slate-700", dot: "bg-slate-500", bar: "bg-slate-400" },
  { id: "applied", label: "Applied", pill: "bg-blue-50 text-blue-700", dot: "bg-blue-600", bar: "bg-blue-600" },
  { id: "interview", label: "Interviewing", pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500", bar: "bg-amber-500" },
  { id: "offer", label: "Offer", pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-600", bar: "bg-emerald-600" },
  { id: "rejected", label: "Rejected", pill: "bg-rose-50 text-rose-700", dot: "bg-rose-600", bar: "bg-rose-500" },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export const SORT_OPTIONS = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "applied_date", label: "Applied date" },
  { id: "company", label: "Company A-Z" },
];

// Dates are stored as UTC midnight date-only values, so format in UTC to avoid an off-by-one day.
export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "-";

export const localTodayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// "overdue" | "today" | "upcoming" | null - rejected applications never need a follow-up.
export const followUpState = (app) => {
  if (!app.followUpDate || app.status === "rejected") return null;
  const day = app.followUpDate.slice(0, 10);
  const today = localTodayISO();
  return day < today ? "overdue" : day === today ? "today" : "upcoming";
};

export const STALE_AFTER_DAYS = 14;

// Days since an "applied" app was sent with no reply, or null if it isn't stale (or a future follow-up is planned).
export const staleDays = (app) => {
  if (app.status !== "applied" || followUpState(app) === "upcoming") return null;
  const lastApplied = [...(app.statusHistory || [])].reverse().find((h) => h.status === "applied")?.changedAt;
  const since = app.appliedDate || lastApplied || app.createdAt;
  const days = Math.floor((Date.now() - new Date(since).getTime()) / 86400000);
  return days >= STALE_AFTER_DAYS ? days : null;
};

export const pendingThankYous = (app) => (app.interviews || []).filter((i) => !i.thankYouSent).length;
