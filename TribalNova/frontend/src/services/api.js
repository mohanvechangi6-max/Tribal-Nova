import axios from "axios";

export const ACCESS_TOKEN_KEY = "gramagpt-access-token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

const publicAuthPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isPublicAuthRequest = publicAuthPaths.some((path) => requestUrl.endsWith(path));

    if (
      error.response?.status === 401 &&
      !isPublicAuthRequest &&
      window.localStorage.getItem(ACCESS_TOKEN_KEY)
    ) {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
      window.dispatchEvent(new Event("gramagpt:unauthorized"));
    }

    return Promise.reject(error);
  },
);

