/**
 * Centralised API client
 * - Injects JWT from Zustand auth store on every request
 * - Handles 401 → token refresh → retry once
 * - Throws typed APIError for consistent error handling in components
 */

import axios, { AxiosError, AxiosInstance } from "axios";
import { useAuthStore } from "../store/auth.store";

export class APIError extends Error {
  constructor(public status: number, message: string, public data?: any) {
    super(message);
  }
}

function createClient(): AxiosInstance {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
    timeout: 15_000,
    headers: { "Content-Type": "application/json" },
  });

  // ── Request: inject access token ──────────────────────────────────────────
  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // ── Response: handle 401 with token refresh ───────────────────────────────
  let isRefreshing = false;
  let refreshQueue: Array<(token: string) => void> = [];

  client.interceptors.response.use(
    (res) => res,
    async (error: AxiosError) => {
      const original = error.config as any;

      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;

        if (isRefreshing) {
          // Queue while refresh is in flight
          return new Promise((resolve) => {
            refreshQueue.push((token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(client(original));
            });
          });
        }

        isRefreshing = true;
        try {
          const refreshToken = useAuthStore.getState().refreshToken;
          const { data } = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`,
            { refreshToken }
          );
          useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
          refreshQueue.forEach((cb) => cb(data.accessToken));
          refreshQueue = [];
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return client(original);
        } catch {
          useAuthStore.getState().logout();
          if (typeof window !== "undefined") window.location.href = "/auth/login";
        } finally {
          isRefreshing = false;
        }
      }

      const message = (error.response?.data as any)?.error ?? error.message;
      throw new APIError(error.response?.status ?? 0, message, error.response?.data);
    }
  );

  return client;
}

export const api = createClient();

// ── Typed API helpers ─────────────────────────────────────────────────────────
export const partsApi = {
  search: (params: Record<string, string | number>) =>
    api.get("/api/parts/search", { params }).then((r) => r.data),
  getByNumber: (partNumber: string) =>
    api.get(`/api/parts/${partNumber}`).then((r) => r.data),
};

export const ordersApi = {
  list:   (params?: Record<string, any>) => api.get("/api/orders", { params }).then((r) => r.data),
  get:    (id: string)                   => api.get(`/api/orders/${id}`).then((r) => r.data),
  submit: (payload: any)                 => api.post("/api/orders", payload).then((r) => r.data),
  reorder:(id: string)                   => api.post(`/api/orders/${id}/reorder`).then((r) => r.data),
};

export const authApi = {
  register:    (data: any) => api.post("/api/auth/register", data).then((r) => r.data),
  login:       (data: any) => api.post("/api/auth/login", data).then((r) => r.data),
  logout:      (data: any) => api.post("/api/auth/logout", data).then((r) => r.data),
  linkExcede:  (data: any) => api.post("/api/auth/link-excede", data).then((r) => r.data),
};

export const listsApi = {
  list:       ()                 => api.get("/api/lists").then((r) => r.data),
  create:     (name: string)     => api.post("/api/lists", { name }).then((r) => r.data),
  addPart:    (listId: string, partId: string, qty = 1) =>
    api.post(`/api/lists/${listId}/items`, { partId, quantity: qty }).then((r) => r.data),
  removePart: (listId: string, itemId: string) =>
    api.delete(`/api/lists/${listId}/items/${itemId}`).then((r) => r.data),
};
