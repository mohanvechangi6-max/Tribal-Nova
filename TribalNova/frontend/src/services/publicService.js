import { api } from "./api";

export const publicService = {
  async getHome() {
    const response = await api.get("/public/home");
    return response.data.data;
  },

  async getVillageWeather(villageId) {
    const response = await api.get(`/public/villages/${villageId}/weather`);
    return response.data.data;
  },

  async getVillageFacilities(villageId) {
    const response = await api.get(`/public/villages/${villageId}/facilities`);
    return response.data.data;
  },
};
