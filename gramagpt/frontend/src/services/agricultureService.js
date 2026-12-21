import { api } from "./api";

export const agricultureService = {
  async weather(villageId) {
    const response = await api.get("/agriculture/weather", { params: { villageId } });
    return response.data.data;
  },

  async forecast(params) {
    const response = await api.get("/agriculture/forecast", { params });
    return response.data.data;
  },

  async marketPrices(filters) {
    const response = await api.get("/agriculture/market-prices", { params: filters });
    return response.data.data;
  },

  async diagnoseCrop({ image, cropName, symptoms, language }) {
    const formData = new FormData();
    formData.append("image", image);
    if (cropName) formData.append("cropName", cropName);
    if (symptoms) formData.append("symptoms", symptoms);
    if (language) formData.append("language", language);
    const response = await api.post("/agriculture/crop-doctor", formData, { timeout: 60000 });
    return response.data.data;
  },

  async listings(params) {
    const response = await api.get("/agriculture/listings", { params });
    return response.data.data.listings;
  },

  async createListing(values) {
    const response = await api.post("/agriculture/listings", values);
    return response.data.data.listing;
  },

  async closeListing(id) {
    const response = await api.patch(`/agriculture/listings/${id}/close`);
    return response.data.data.listing;
  },

  async deleteListing(id) {
    return api.delete(`/agriculture/listings/${id}`);
  },

  async farmerProfile() {
    const response = await api.get("/agriculture/farmer-profile");
    return response.data.data.profile;
  },

  async saveFarmerProfile(values) {
    const response = await api.put("/agriculture/farmer-profile", values);
    return response.data.data.profile;
  },
};
