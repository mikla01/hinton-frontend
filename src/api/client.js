import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

const client = axios.create({ baseURL });

export const tokenStore = {
  getAccess: () => localStorage.getItem("hinton_access") || "",
  getRefresh: () => localStorage.getItem("hinton_refresh") || "",
  set: (access, refresh) => {
    if (access) localStorage.setItem("hinton_access", access);
    if (refresh) localStorage.setItem("hinton_refresh", refresh);
  },
  clear: () => {
    localStorage.removeItem("hinton_access");
    localStorage.removeItem("hinton_refresh");
  },
};

client.interceptors.request.use((config) => {
  const token = tokenStore.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

client.interceptors.response.use(
  (r) => r,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry && tokenStore.getRefresh()) {
      orig._retry = true;
      try {
        refreshing =
          refreshing ||
          axios
            .post(`${baseURL}/auth/token/refresh/`, { refresh: tokenStore.getRefresh() })
            .then((res) => {
              tokenStore.set(res.data.access, res.data.refresh);
              return res.data.access;
            })
            .finally(() => {
              refreshing = null;
            });
        const nextAccess = await refreshing;
        orig.headers.Authorization = `Bearer ${nextAccess}`;
        return client(orig);
      } catch {
        tokenStore.clear();
      }
    }
    return Promise.reject(err);
  }
);

export function formatApiError(err) {
  const data = err?.response?.data;
  if (!data) return err?.message || "Error inesperado.";
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  const parts = Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`);
  return parts.join(" · ") || "Error de validación.";
}

export default client;
