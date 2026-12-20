import { Skeleton } from "@/components/ui/skeleton";
import { STATUSES } from "@/constants/statuses";

const Metric = ({ label, value, hint, testId, delay }) => (
  <div className="rise bg-card border border-border rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]" style={{ animationDelay: `${delay}ms` }}>
    <p className="eyebrow">{label}</p>
    <p className="font-mono-num text-3xl sm:text-4xl font-bold tracking-tight mt-3" data-testid={testId}>{value}</p>
    <p className="text-xs text-muted-foreground mt-2">{hint}</p>
  </div>
);

const StageCount = ({ status, count, active, onClick }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    data-testid={`stage-count-${status.id}`}
    className={`text-left bg-card border rounded-xl px-4 py-3 hover:-translate-y-0.5 transition-[transform,border-color] duration-200 ${active ? "border-zinc-900" : "border-border"}`}
  >
    <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      <span className={`h-2 w-2 rounded-full ${status.dot}`} /> {status.label}
    </span>
    <span className="block font-mono-num text-2xl font-bold mt-1" data-testid={`stage-count-value-${status.id}`}>{count}</span>
  </button>
);

export default function StatsCards({ stats, loading, activeStatus, onStatusClick }) {
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
      </div>
    );
  }
  if (!stats) return null;

  return (
    <section className="space-y-4" data-testid="dashboard-metrics-container">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Metric label="Total tracked" value={stats.total} hint="All stages, including wishlist" testId="metric-total-applications" delay={0} />
        <Metric label="Response rate" value={`${stats.responseRate}%`} hint="Submitted apps that got any reply" testId="metric-response-rate" delay={60} />
        <Metric label="Interview rate" value={`${stats.interviewRate}%`} hint="Submitted apps that reached interview" testId="metric-interview-rate" delay={120} />
        <Metric label="Offers" value={stats.offers} hint="Keep going - they add up" testId="metric-offers-count" delay={180} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" data-testid="stage-counts-row">
        {STATUSES.map((s) => (
          <StageCount key={s.id} status={s} count={stats.byStatus[s.id]} active={activeStatus === s.id} onClick={() => onStatusClick(s.id)} />
        ))}
      </div>
      {stats.total > 0 && (
        <div className="flex h-2 rounded-full overflow-hidden bg-secondary" data-testid="metrics-status-distribution-bar">
          {STATUSES.map((s) => stats.byStatus[s.id] > 0 && (
            <span key={s.id} title={`${s.label}: ${stats.byStatus[s.id]}`} className={`${s.bar} transition-[width] duration-500`} style={{ width: `${(stats.byStatus[s.id] / stats.total) * 100}%` }} />
          ))}
        </div>
      )}
    </section>
  );
}
