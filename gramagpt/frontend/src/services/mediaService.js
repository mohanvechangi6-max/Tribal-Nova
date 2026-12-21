import { api } from "./api";

const apiOrigin = new URL(
  api.defaults.baseURL,
  typeof window === "undefined" ? "http://localhost" : window.location.origin,
).origin;

export function uploadedImageUrl(imagePath) {
  return new URL(imagePath, apiOrigin).toString();
}
