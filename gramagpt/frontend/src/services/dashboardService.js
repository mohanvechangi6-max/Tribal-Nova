import { api } from "./api";

export const dashboardService = {
  async get(villageId) {
    const response = await api.get("/dashboard", { params: { villageId } });
    return response.data.data;
  },
};
