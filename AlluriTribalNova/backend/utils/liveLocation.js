import { ROLES } from "./roles.js";

const shareableRoles = new Set([
  ROLES.VILLAGE_SECRETARY,
  ROLES.VILLAGE_ADMIN,
  ROLES.DISTRICT_ADMIN,
]);

const deviceTypes = new Set(["field_staff", "village_vehicle"]);

export function canShareLiveLocation(roles) {
  return Array.isArray(roles) && roles.some((role) => shareableRoles.has(role));
}

export function normalizeLiveLocation(payload, identity) {
  if (!canShareLiveLocation(identity.roles) || !payload || typeof payload !== "object") {
    return null;
  }

  const { latitude, longitude, accuracy, deviceType } = payload;
  if (
    !deviceTypes.has(deviceType) ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    !Number.isFinite(accuracy) ||
    accuracy < 0 ||
    accuracy > 100000
  ) {
    return null;
  }

  const label = typeof payload.label === "string"
    ? payload.label.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 60)
    : "";
  if (deviceType === "village_vehicle" && !label) return null;

  return {
    id: identity.id,
    name: identity.name,
    deviceType,
    label,
    latitude,
    longitude,
    accuracy,
    updatedAt: identity.updatedAt,
  };
}

export function toPublicLiveLocation(location) {
  return {
    id: location.id,
    name: location.name,
    deviceType: location.deviceType,
    label: location.label,
    latitude: location.latitude,
    longitude: location.longitude,
    accuracy: location.accuracy,
    updatedAt: location.updatedAt,
  };
}
