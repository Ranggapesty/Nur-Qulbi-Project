import axios, { AxiosError, AxiosInstance } from "axios";
import { ApiResponse } from "@/types/api";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${typeof window === "undefined" ? process.env.API_INTERNAL_URL ?? API_URL : API_URL}/api`,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export class ApiRequestError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const { data } = await promise;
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
    throw new ApiRequestError(message, axiosErr.response?.status ?? 500);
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
