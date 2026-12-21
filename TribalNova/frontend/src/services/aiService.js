import { api } from "./api";

export const aiService = {
  async listSessions() {
    const response = await api.get("/ai/sessions");
    return response.data.data.sessions;
  },

  async getSession(sessionId) {
    const response = await api.get(`/ai/sessions/${sessionId}`);
    return response.data.data.session;
  },

  async sendMessage(values) {
    const response = await api.post("/ai/chat", values, { timeout: 60000 });
    return response.data.data;
  },

  async clearSession(sessionId) {
    return api.delete(`/ai/sessions/${sessionId}`);
  },
};
