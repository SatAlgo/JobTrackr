import axios from "axios";

const BACKEND_URL = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
const client = axios.create({ baseURL: `${BACKEND_URL}/api`, timeout: 15000 });
// Turns any axios error into a readable message (+ field errors from the API's VALIDATION_ERROR).
export function parseError(err) {
  const apiError = err?.response?.data?.error;
  if (apiError) {
    const fieldErrors = Object.fromEntries((apiError.details || []).map((d) => [d.field, d.message]));
    return { message: apiError.message, fieldErrors };
  }
  if (err?.code === "ECONNABORTED") return { message: "The request timed out. Please try again.", fieldErrors: {} };
  return { message: "Network error - check your connection and try again.", fieldErrors: {} };
}

export function createApplicationsApi(getToken) {
  const auth = async () => ({ headers: { Authorization: `Bearer ${await getToken()}` } });
  return {
    list: async (params) => (await client.get("/applications", { ...(await auth()), params })).data,
    stats: async () => (await client.get("/applications/stats", await auth())).data.data,
    create: async (body) => (await client.post("/applications", body, await auth())).data.data,
    update: async (id, body) => (await client.patch(`/applications/${id}`, body, await auth())).data.data,
    setStatus: async (id, status, extra = {}) => (await client.patch(`/applications/${id}/status`, { status, ...extra }, await auth())).data.data,
    remove: async (id) => client.delete(`/applications/${id}`, await auth()),
  };
}
