import axios from "axios";
import { useAuthStore } from "@/store/useAuthStore";

export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined" && window.location?.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:5001/api/v1`;
  }
  return "http://localhost:5001/api/v1";
}

const API_BASE_URL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  // Dynamically adapt API URL to matching host IP/domain when in browser
  if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_API_URL && window.location?.hostname) {
    config.baseURL = `${window.location.protocol}//${window.location.hostname}:5001/api/v1`;
  }
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      // Skip refresh token attempt if request was login/register/refresh itself
      if (originalRequest.url?.includes("/auth/")) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      try {
        const activeBaseUrl = typeof window !== "undefined" && !process.env.NEXT_PUBLIC_API_URL && window.location?.hostname
          ? `${window.location.protocol}//${window.location.hostname}:5001/api/v1`
          : API_BASE_URL;

        refreshPromise ||= axios
          .post(`${activeBaseUrl}/auth/refresh-token`, {}, { withCredentials: true })
          .then((r) => r.data.data.token)
          .finally(() => {
            refreshPromise = null;
          });

        const newToken = await refreshPromise;
        useAuthStore.getState().setToken(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        useAuthStore.getState().logout();
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export { API_BASE_URL };
