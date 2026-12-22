import axios from "axios";

export const ACCESS_TOKEN_KEY = "gramagpt-access-token";

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function isLocalHostname(hostname) {
  return LOCAL_HOSTNAMES.has(hostname);
}

// Chooses the API address so the site also works when it is opened on a phone.
// A phone cannot reach the developer's "localhost", so an API URL that points at localhost
// is only used when the page itself is opened on localhost. Otherwise the request goes to the
// same site at /api: in development Vite forwards it to the backend (see vite.config.js).
export function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  if (typeof window === "undefined") return configured || "http://localhost:5000/api";

  const pageIsLocal = isLocalHostname(window.location.hostname);
  if (configured) {
    try {
      const configuredUrl = new URL(configured, window.location.origin);
      if (!isLocalHostname(configuredUrl.hostname) || pageIsLocal) return configured;
    } catch {
      // Fall through to the same-site API path.
    }
  }

  if (pageIsLocal && !configured) return "http://localhost:5000/api";
  if (!configured && !import.meta.env.DEV) {
    console.error(
      "VITE_API_URL is not set for this build, so the app is calling /api on its own site. " +
        "Set VITE_API_URL to the backend URL ending in /api and redeploy the frontend.",
    );
  }
  return "/api";
}

export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  // Free Render services sleep when idle and can take up to a minute to wake up.
  timeout: 60000,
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

let warmUpRequest = null;

// Wakes a sleeping backend as soon as someone opens the sign-in or registration page,
// so the real request does not have to wait for the server to start.
export function warmUpApi() {
  if (!warmUpRequest) {
    warmUpRequest = api.get("/health", { timeout: 60000 }).catch(() => {
      warmUpRequest = null;
    });
  }
  return warmUpRequest;
}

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

