import { axiosClient } from "./axiosClient";

export const authApi = {
  login: (credentials) => axiosClient.post("/auth/login", credentials).then((r) => r.data),
  refresh: (refreshToken) =>
    axiosClient.post("/auth/refresh", { refreshToken }).then((r) => r.data),
  forgotPassword: (email) =>
    axiosClient.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (token, newPassword) =>
    axiosClient.post("/auth/reset-password", { token, newPassword }).then((r) => r.data),
  logout: (refreshToken) => axiosClient.post("/auth/logout", { refreshToken }).then((r) => r.data),
  me: (userId) =>
    axiosClient
      .get("/auth/me", { headers: { "X-Demo-User-Id": userId } })
      .then((r) => r.data),
};
