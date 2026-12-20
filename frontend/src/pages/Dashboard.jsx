import { useEffect, useState } from "react";
import { AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import StatsCards from "@/components/applications/StatsCards";
import FilterBar from "@/components/applications/FilterBar";
import KanbanBoard from "@/components/applications/KanbanBoard";
import ApplicationsTable from "@/components/applications/ApplicationsTable";
import ApplicationFormDialog from "@/components/applications/ApplicationFormDialog";
import ApplicationDetailSheet from "@/components/applications/ApplicationDetailSheet";
import DeleteDialog from "@/components/applications/DeleteDialog";
import useApplications from "@/hooks/useApplications";
import usePersistentState from "@/hooks/usePersistentState";
import FollowUpBanner from "@/components/applications/FollowUpBanner";
import StaleBanner from "@/components/applications/StaleBanner";
import { SORT_OPTIONS, localTodayISO } from "@/constants/statuses";
import EmptyBoard from "@/components/applications/EmptyBoard";

const useDebounced = (value, ms) => {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
};

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = usePersistentState("jobtrackr.sort", "newest", SORT_OPTIONS.map((o) => o.id));
  const [view, setView] = usePersistentState("jobtrackr.view", "board", ["board", "table"]);
  const [formState, setFormState] = useState({ open: false, app: null });
  const [detail, setDetail] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const q = useDebounced(search.trim(), 300);
  const apps = useApplications({ q, status, sort });

  const handlers = {
    onOpen: setDetail,
    onEdit: (app) => setFormState({ open: true, app }),
    onDelete: setToDelete,
    onStatusChange: (app, next) => {
      if (next === app.status) return;
      // Send the user's local date so "today" matches their calendar, not the server's.
      const extra = next === "applied" && !app.appliedDate ? { appliedDate: localTodayISO() } : undefined;
      apps.setStatus(app.id, next, extra);
    },
  };
  const openNew = () => setFormState({ open: true, app: null });

  const onSubmit = (body) => (formState.app ? apps.update(formState.app.id, body) : apps.create(body));

  return (
    <div className="min-h-screen" data-testid="dashboard-page">
      <Header onNew={() => setFormState({ open: true, app: null })} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4 rise">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">Your job search</h1>
          </div>
          <Button className="rounded-full sm:hidden" onClick={() => setFormState({ open: true, app: null })} data-testid="mobile-new-application-button">
            <Plus className="h-4 w-4 mr-1" /> New
          </Button>
        </div>

        <StatsCards stats={apps.stats} loading={apps.loading} activeStatus={status} onStatusClick={(s) => setStatus(status === s ? "" : s)} />

        <FollowUpBanner items={apps.items} onOpen={setDetail} />
        <StaleBanner items={apps.items} onOpen={setDetail} />

        <FilterBar
          search={search} onSearch={setSearch}
          status={status} onStatus={setStatus}
          sort={sort} onSort={setSort}
          view={view} onView={setView}
          onClear={() => { setSearch(""); setStatus(""); setSort("newest"); }}
        />

        {apps.error && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700" data-testid="dashboard-error-alert">
            <AlertCircle className="h-4 w-4" /> <span className="text-sm flex-1">{apps.error}</span>
            <Button variant="outline" size="sm" onClick={apps.refresh} data-testid="dashboard-retry-button">Retry</Button>
          </div>
        )}

        {!apps.loading && apps.stats?.total === 0 ? (
          <EmptyBoard onAdd={openNew} />
        ) : view === "board"
          ? <KanbanBoard items={apps.items} loading={apps.loading} {...handlers} />
          : <ApplicationsTable items={apps.items} loading={apps.loading} {...handlers} />}
      </main>

      <ApplicationFormDialog
        open={formState.open}
        app={formState.app}
        onClose={() => setFormState({ open: false, app: null })}
        onSubmit={onSubmit}
      />
      <ApplicationDetailSheet
        app={detail && (apps.items.find((a) => a.id === detail.id) || detail)}
        onClose={() => setDetail(null)}
        onEdit={(app) => { setDetail(null); setFormState({ open: true, app }); }}
        onSaveInterviews={apps.saveInterviews}
      />
      <DeleteDialog
        app={toDelete}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => { await apps.remove(toDelete.id); setToDelete(null); setDetail(null); }}
      />
    </div>
  );
}
