// The live website. Always allowed, so sign-in works even if CLIENT_URL is missing on the server.
export const PRODUCTION_FRONTEND_ORIGIN = "https://tribal-nova-frontend.onrender.com";

export function getAllowedOrigins(environment = process.env) {
  const configured = [
    ...(environment.CLIENT_URL ? environment.CLIENT_URL.split(",") : []),
    ...(environment.FRONTEND_URL ? [environment.FRONTEND_URL] : []),
  ]
    .map((value) => {
      try {
        return new URL(value.trim()).origin;
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return [
    ...new Set([
      ...(configured.length ? configured : ["http://localhost:5173"]),
      PRODUCTION_FRONTEND_ORIGIN,
    ]),
  ];
}

export function isAllowedOrigin(origin, allowedOrigins = getAllowedOrigins()) {
  return !origin || allowedOrigins.includes(origin);
}
