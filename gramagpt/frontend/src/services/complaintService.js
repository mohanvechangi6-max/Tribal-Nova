import { api } from "./api";
import { uploadedImageUrl } from "./mediaService";

export const complaintService = {
  async list(filters = {}) {
    const response = await api.get("/complaints", { params: filters });
    return response.data.data;
  },

  async create(values) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, value);
      }
    });
    const response = await api.post("/complaints", formData);
    return response.data.data.complaint;
  },

  async updateStatus(id, update) {
    const response = await api.patch(`/complaints/${id}/status`, update);
    return response.data.data.complaint;
  },

  async assign(id, assignedTo) {
    const response = await api.patch(`/complaints/${id}/assignment`, { assignedTo });
    return response.data.data.complaint;
  },
};

export const complaintImageUrl = uploadedImageUrl;
