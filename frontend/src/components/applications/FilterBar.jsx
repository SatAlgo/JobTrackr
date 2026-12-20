import { LayoutGrid, List, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUSES, SORT_OPTIONS } from "@/constants/statuses";

const ViewButton = ({ active, onClick, icon: Icon, label, testId }) => (
  <button
    onClick={onClick}
    data-testid={testId}
    aria-pressed={active}
    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full transition-colors ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
  >
    <Icon className="h-4 w-4" /> {label}
  </button>
);

export default function FilterBar({ search, onSearch, status, onStatus, sort, onSort, view, onView, onClear }) {
  const dirty = search || status || sort !== "newest";
  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search company, role or location" className="pl-9 rounded-full bg-card" data-testid="applications-search-input" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={status || "all"} onValueChange={(v) => onStatus(v === "all" ? "" : v)}>
          <SelectTrigger className="w-40 rounded-full bg-card" data-testid="filter-status-select"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={onSort}>
          <SelectTrigger className="w-40 rounded-full bg-card" data-testid="sort-by-select"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
        {dirty && (
          <button onClick={onClear} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="clear-filters-button">
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
        <div className="flex gap-1 p-1 rounded-full border border-border bg-card lg:ml-auto">
          <ViewButton active={view === "board"} onClick={() => onView("board")} icon={LayoutGrid} label="Board" testId="view-mode-kanban-button" />
          <ViewButton active={view === "table"} onClick={() => onView("table")} icon={List} label="Table" testId="view-mode-table-button" />
        </div>
      </div>
    </div>
  );
}
