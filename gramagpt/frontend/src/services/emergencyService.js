import { api } from "./api";

export const emergencyService = {
  async list(villageId) {
    const response = await api.get("/emergency", { params: { villageId } });
    return response.data.data;
  },
};
