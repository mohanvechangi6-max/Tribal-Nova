import { api } from "./api";

export const authService = {
  async login(credentials) {
    const response = await api.post("/auth/login", credentials);
    return response.data.data;
  },

  async register(details) {
    const response = await api.post("/auth/register", details);
    return response.data.data;
  },

  async logout() {
    return api.post("/auth/logout");
  },

  async getCurrentUser() {
    const response = await api.get("/auth/me");
    return response.data.data.user;
  },

  async updateProfile(profile) {
    const response = await api.patch("/auth/me", profile);
    return response.data.data.user;
  },

  async updateAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await api.patch("/auth/me/avatar", formData);
    return response.data.data.user;
  },

  async changePassword(passwords) {
    const response = await api.patch("/auth/me/password", passwords);
    return response.data;
  },

  async updateSettings(preferences) {
    const response = await api.patch("/auth/me/settings", preferences);
    return response.data.data.user;
  },

  async forgotPassword(email) {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async resetPassword(token, password) {
    const response = await api.post("/auth/reset-password", { token, password });
    return response.data;
  },
};

