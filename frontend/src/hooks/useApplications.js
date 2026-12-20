import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/react";
import { toast } from "sonner";
import { createApplicationsApi, parseError } from "@/lib/api";

// Owns the list + stats for the dashboard and exposes CRUD actions that refresh both.
export default function useApplications(filters) {
  const { getToken } = useAuth();
  const api = useMemo(() => createApplicationsApi(getToken), [getToken]);
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const params = { sort: filters.sort, limit: 100, ...(filters.status && { status: filters.status }), ...(filters.q && { q: filters.q }) };
      const [list, s] = await Promise.all([api.list(params), api.stats()]);
      setItems(list.data);
      setStats(s);
      setError("");
    } catch (err) {
      setError(parseError(err).message);
    } finally {
      setLoading(false);
    }
  }, [api, filters.sort, filters.status, filters.q]);

  useEffect(() => { refresh(); }, [refresh]);

  const run = useCallback(async (fn, successMsg) => {
    try {
      const result = await fn();
      if (successMsg) toast.success(successMsg);
      await refresh();
      return { ok: true, result };
    } catch (err) {
      const parsed = parseError(err);
      toast.error(parsed.message);
      return { ok: false, ...parsed };
    }
  }, [refresh]);

  return {
    items, stats, loading, error, refresh,
    create: (body) => run(() => api.create(body), "Application added"),
    update: (id, body) => run(() => api.update(id, body), "Application updated"),
    setStatus: (id, status, extra) => run(() => api.setStatus(id, status, extra), "Status updated"),
    saveInterviews: (id, interviews) => run(() => api.update(id, { interviews }), "Interview notes saved"),
    remove: (id) => run(() => api.remove(id), "Application deleted"),
  };
}
