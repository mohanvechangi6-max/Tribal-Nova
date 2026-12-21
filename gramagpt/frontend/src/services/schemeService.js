import { api } from "./api";

export const schemeService = {
  async list(filters = {}) {
    const response = await api.get("/schemes", { params: filters });
    return response.data.data;
  },

  async create(scheme) {
    const response = await api.post("/schemes", scheme);
    return response.data.data.scheme;
  },

  async update(id, scheme) {
    const response = await api.patch(`/schemes/${id}`, scheme);
    return response.data.data.scheme;
  },

  async archive(id) {
    return api.delete(`/schemes/${id}`);
  },

  async setFavorite(id, isFavorite) {
    const response = isFavorite
      ? await api.delete(`/schemes/${id}/favorite`)
      : await api.post(`/schemes/${id}/favorite`);
    return response.data.data.isFavorite;
  },
};
