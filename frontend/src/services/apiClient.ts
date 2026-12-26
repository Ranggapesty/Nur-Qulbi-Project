import axios, { AxiosError, AxiosInstance } from "axios";
import { ApiResponse } from "@/types/api";
import { clearSession, getStoredToken } from "@/lib/authSession";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export const UPLOAD_TIMEOUT_MS = 60_000;

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${typeof window === "undefined" ? process.env.API_INTERNAL_URL ?? API_URL : API_URL}/api`,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url ?? "";
    const isCredentialCheck =
      url.includes("/auth/login") ||
      url.includes("/auth/change-password") ||
      url.includes("/auth/reset-confirm");
    if (typeof window !== "undefined" && error.response?.status === 401 && !isCredentialCheck) {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export class ApiRequestError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function unwrap<T>(
  promise: Promise<{ status: number; data: ApiResponse<T> | undefined }>
): Promise<T> {
  try {
    const { data, status } = await promise;
    if (status === 204 || data == null) {
      return undefined as T;
    }
    if (!data.success) {
      throw new ApiRequestError(data.message ?? "Request failed", 400, data.details);
    }
    return data.data;
  } catch (err) {
    if (err instanceof ApiRequestError) throw err;
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    const responseData = axiosErr.response?.data;
    const message =
      responseData && "message" in responseData && responseData.message
        ? responseData.message
        : axiosErr.message || "Network error";
    const details =
      responseData && "details" in responseData ? responseData.details : undefined;
    throw new ApiRequestError(message, axiosErr.response?.status ?? 500, details);
  }
}

export const http = {
  get: <T>(url: string, config?: Parameters<typeof apiClient.get>[1]) =>
    unwrap<T>(apiClient.get(url, config)),
  post: <T>(url: string, body?: unknown, config?: Parameters<typeof apiClient.post>[2]) =>
    unwrap<T>(apiClient.post(url, body, config)),
  put: <T>(url: string, body?: unknown, config?: Parameters<typeof apiClient.put>[2]) =>
    unwrap<T>(apiClient.put(url, body, config)),
  patch: <T>(url: string, body?: unknown, config?: Parameters<typeof apiClient.patch>[2]) =>
    unwrap<T>(apiClient.patch(url, body, config)),
  delete: <T>(url: string, config?: Parameters<typeof apiClient.delete>[1]) =>
    unwrap<T>(apiClient.delete(url, config)),
};
