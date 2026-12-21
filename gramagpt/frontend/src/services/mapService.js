import { api } from "./api";

// Loading a mandal for the first time can take up to a minute: the server fetches it
// from OpenStreetMap at one request per second.
const slowTimeout = 120000;

export const mapService = {
  async mandals() {
    const response = await api.get("/map/mandals");
    return response.data.data;
  },

  async places(mandalKey, group) {
    const response = await api.get(`/map/mandals/${mandalKey}/places`, { params: { group }, timeout: slowTimeout });
    return response.data.data;
  },

  async search(q) {
    const response = await api.get("/map/search", { params: { q }, timeout: 30000 });
    return response.data.data;
  },

  async villageProfile(placeId) {
    const response = await api.get(`/map/village-profiles/${placeId}`);
    return response.data.data;
  },

  async saveVillageProfile(placeId, values) {
    const response = await api.put(`/map/village-profiles/${placeId}`, values);
    return response.data.data.profile;
  },

  async addPlace(values) {
    const response = await api.post("/map/places", values);
    return response.data.data.place;
  },

  async removePlace(id) {
    return api.delete(`/map/places/${id.replace(/^place:/, "")}`);
  },
};
