import { api } from "./api";

export const villageService = {
  async list() {
    const response = await api.get("/villages");
    return response.data.data.villages;
  },

  async update(villageId, values) {
    const response = await api.patch(`/admin/villages/${villageId}`, values);
    return response.data.data.village;
  },
};
