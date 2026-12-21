import { api } from "./api";

export const adminService = {
  async statistics(villageId) {
    const response = await api.get("/admin/statistics", { params: villageId ? { villageId } : {} });
    return response.data.data;
  },
  async citizens(filters = {}) {
    const response = await api.get("/admin/citizens", { params: filters });
    return response.data.data;
  },
  async updateCitizenStatus(userId, isActive) {
    const response = await api.patch(`/admin/citizens/${userId}/status`, { isActive });
    return response.data.data;
  },
  async users(filters = {}) {
    const response = await api.get("/admin/users", { params: filters });
    return response.data.data;
  },
  async updateUser(userId, changes) {
    const response = await api.patch(`/admin/users/${userId}`, changes);
    return response.data.data.user;
  },
  async villages(filters = {}) {
    const response = await api.get("/admin/villages", { params: filters });
    return response.data.data;
  },
  async updateVillage(villageId, changes) {
    const response = await api.patch(`/admin/villages/${villageId}`, changes);
    return response.data.data.village;
  },
  async assignees(villageId) {
    const response = await api.get("/admin/assignees", {
      params: villageId ? { villageId } : {},
    });
    return response.data.data.assignees;
  },
};
