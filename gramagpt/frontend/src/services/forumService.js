import { api } from "./api";

export const forumService = {
  async list(filters = {}) {
    const response = await api.get("/forum", { params: filters });
    return response.data.data;
  },

  async create(values) {
    const response = await api.post("/forum", values);
    return response.data.data.post;
  },

  async update(id, values) {
    const response = await api.patch(`/forum/${id}`, values);
    return response.data.data.post;
  },

  async remove(id) {
    return api.delete(`/forum/${id}`);
  },

  async comment(id, body) {
    const response = await api.post(`/forum/${id}/comments`, { body });
    return response.data.data.post;
  },

  async updateComment(postId, commentId, body) {
    const response = await api.patch(`/forum/${postId}/comments/${commentId}`, { body });
    return response.data.data.post;
  },

  async removeComment(postId, commentId) {
    const response = await api.delete(`/forum/${postId}/comments/${commentId}`);
    return response.data.data.post;
  },

  async setLike(id, liked) {
    const response = liked
      ? await api.delete(`/forum/${id}/like`)
      : await api.post(`/forum/${id}/like`);
    return response.data.data.post;
  },

  async moderate(id, moderationStatus) {
    const response = await api.patch(`/forum/${id}/moderation`, { moderationStatus });
    return response.data.data.post;
  },
};
