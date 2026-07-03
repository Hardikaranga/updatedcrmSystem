import axios from "axios";
import { mockBackend } from "./mockBackend";
import { tokenStorage } from "../lib/tokenStorage";

// This axios instance is wired to a custom "mock adapter" below instead of
// a real baseURL. It behaves exactly like a normal axios client from the
// call-site's perspective (interceptors, error shape, async), which means
// swapping to a real backend later is just: remove the adapter option and
// set baseURL to your real API.
export const axiosClient = axios.create({
  baseURL: "/api",
  timeout: 15000,
});

// --- Mock adapter: routes specific auth endpoints to mockBackend ---
axiosClient.defaults.adapter = async (config) => {
  const { url, method, data } = config;
  const body = data ? JSON.parse(data) : {};

  const respond = (status, payload) => ({
    data: payload,
    status,
    statusText: status >= 200 && status < 300 ? "OK" : "Error",
    headers: {},
    config,
  });

  try {
    if (url === "/auth/login" && method === "post") {
      const result = await mockBackend.login(body);
      return respond(200, result);
    }
    if (url === "/auth/refresh" && method === "post") {
      const result = await mockBackend.refreshToken(body);
      return respond(200, result);
    }
    if (url === "/auth/forgot-password" && method === "post") {
      const result = await mockBackend.forgotPassword(body);
      return respond(200, result);
    }
    if (url === "/auth/reset-password" && method === "post") {
      const result = await mockBackend.resetPassword(body);
      return respond(200, result);
    }
    if (url === "/auth/logout" && method === "post") {
      const result = await mockBackend.logout(body);
      return respond(200, result);
    }
    if (url === "/auth/me" && method === "get") {
      const userId = config.headers?.["X-Demo-User-Id"];
      const result = await mockBackend.getMe({ userId });
      return respond(200, result);
    }
    if (url === "/candidates" && method === "get") {
  const result = await mockBackend.getCandidates();
  console.log(result);
  return respond(200, result);
  if (url === "/jobs" && method === "get") {
  const result = await mockBackend.getJobs();
  return respond(200, result);
}
  
}
    const err = new Error(`No mock route for ${method?.toUpperCase()} ${url}`);
    err.status = 404;
    throw err;
  } catch (err) {
    const status = err.status || 500;
    const error = new Error(err.message || "Request failed");
    error.response = { status, data: { message: err.message }, config };
    error.config = config;
    throw error;
  }
};

// Attach access token to every outgoing request
axiosClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401 (single-flight to avoid parallel refresh storms)
let refreshPromise = null;

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (status === 401 && !originalRequest._retry && originalRequest.url !== "/auth/refresh") {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          const refreshToken = tokenStorage.getRefreshToken();
          if (!refreshToken) throw error;
          refreshPromise = axiosClient
            .post("/auth/refresh", { refreshToken })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const { data } = await refreshPromise;
        tokenStorage.setTokens(data.accessToken, data.refreshToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        tokenStorage.clear();
        window.dispatchEvent(new CustomEvent("auth:logout"));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
