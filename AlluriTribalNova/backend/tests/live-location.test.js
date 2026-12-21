import { canShareLiveLocation, normalizeLiveLocation, toPublicLiveLocation } from "../utils/liveLocation.js";

const identity = {
  id: "tracker-1",
  name: "Village Operator",
  roles: ["Village Secretary"],
  updatedAt: "2026-12-14T10:00:00.000Z",
};

describe("live location sharing", () => {
  test("allows only village staff roles to share locations", () => {
    expect(canShareLiveLocation(["Citizen"])).toBe(false);
    expect(canShareLiveLocation(["Village Secretary"])).toBe(true);
    expect(canShareLiveLocation(["Village Admin"])).toBe(true);
  });

  test("normalizes a valid opted-in vehicle location and its label", () => {
    const location = normalizeLiveLocation({
      latitude: 18.33,
      longitude: 82.87,
      accuracy: 18,
      deviceType: "village_vehicle",
      label: "  Water tanker 1  ",
      name: "Untrusted client name",
    }, identity);

    expect(location).toEqual({
      id: "tracker-1",
      name: "Village Operator",
      deviceType: "village_vehicle",
      label: "Water tanker 1",
      latitude: 18.33,
      longitude: 82.87,
      accuracy: 18,
      updatedAt: "2026-12-14T10:00:00.000Z",
    });
  });

  test("rejects invalid coordinates, unsupported device types, and unnamed vehicles", () => {
    const basePayload = {
      latitude: 18.33,
      longitude: 82.87,
      accuracy: 18,
      deviceType: "field_staff",
    };

    expect(normalizeLiveLocation({ ...basePayload, latitude: 91 }, identity)).toBeNull();
    expect(normalizeLiveLocation({ ...basePayload, deviceType: "other" }, identity)).toBeNull();
    expect(normalizeLiveLocation({ ...basePayload, deviceType: "village_vehicle" }, identity)).toBeNull();
    expect(normalizeLiveLocation(basePayload, { ...identity, roles: ["Citizen"] })).toBeNull();
  });

  test("publishes only the public location fields", () => {
    const location = normalizeLiveLocation({
      latitude: 18.33,
      longitude: 82.87,
      accuracy: 18,
      deviceType: "field_staff",
    }, identity);

    expect(toPublicLiveLocation({ ...location, socketId: "private-socket", userId: "private-user" }))
      .not.toHaveProperty("socketId");
    expect(toPublicLiveLocation({ ...location, socketId: "private-socket", userId: "private-user" }))
      .not.toHaveProperty("userId");
  });
});
