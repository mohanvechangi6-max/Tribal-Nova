import { api } from "./api";

export const contentService = {
  async list(resource, filters = {}) {
    const response = await api.get(`/content/${resource}`, { params: filters });
    return response.data.data;
  },

  async get(resource, id) {
    const response = await api.get(`/content/${resource}/${id}`);
    return response.data.data.item;
  },

  async create(resource, values) {
    const response = await api.post(`/content/${resource}`, values);
    return response.data.data.item;
  },

  async update(resource, id, values) {
    const response = await api.patch(`/content/${resource}/${id}`, values);
    return response.data.data.item;
  },

  async archive(resource, id) {
    return api.delete(`/content/${resource}/${id}`);
  },
};
