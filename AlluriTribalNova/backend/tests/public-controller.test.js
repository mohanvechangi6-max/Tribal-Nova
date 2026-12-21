import { jest } from "@jest/globals";

const villageModel = { find: jest.fn(), findOne: jest.fn() };
const announcementModel = { find: jest.fn() };
const schemeModel = { countDocuments: jest.fn() };
const villageServiceModel = { countDocuments: jest.fn() };
const cropInfoModel = { findOne: jest.fn() };
const facilityModel = { find: jest.fn() };
const getCurrentWeather = jest.fn();

jest.unstable_mockModule("../models/Village.js", () => ({ default: villageModel }));
jest.unstable_mockModule("../models/Announcement.js", () => ({ default: announcementModel }));
jest.unstable_mockModule("../models/Scheme.js", () => ({ default: schemeModel }));
jest.unstable_mockModule("../models/VillageService.js", () => ({ default: villageServiceModel }));
jest.unstable_mockModule("../models/CropInfo.js", () => ({ default: cropInfoModel }));
jest.unstable_mockModule("../models/Facility.js", () => ({ default: facilityModel }));
jest.unstable_mockModule("../services/weatherService.js", () => ({ getCurrentWeather }));

const {
  getPublicHome,
  getPublicVillageFacilities,
  getPublicVillageWeather,
} = await import("../controllers/publicController.js");

function query(result) {
  const chain = {
    select: jest.fn(() => chain),
    populate: jest.fn(() => chain),
    sort: jest.fn(() => chain),
    limit: jest.fn(() => chain),
    lean: jest.fn(async () => result),
  };
  return chain;
}

function response() {
  const result = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  return result;
}

describe("public homepage controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns database counts and only public announcement query criteria", async () => {
    const village = {
      _id: { toString: () => "village-id" },
      name: "Sample Hamlet",
      mandal: "Paderu",
      district: "Alluri Sitharama Raju",
      latitude: null,
      longitude: null,
      isSampleData: true,
    };
    const announcement = {
      _id: { toString: () => "announcement-id" },
      villageId: { name: "Sample Hamlet", mandal: "Paderu" },
      title: "Sample notice",
      isSampleData: true,
    };
    villageModel.find.mockReturnValue(query([village]));
    announcementModel.find.mockReturnValue(query([announcement]));
    schemeModel.countDocuments.mockResolvedValue(3);
    villageServiceModel.countDocuments.mockResolvedValue(2);
    cropInfoModel.findOne.mockReturnValue(query(null));

    const result = response();
    await getPublicHome({}, result);

    expect(result.statusCode).toBe(200);
    expect(result.body.data.statistics).toEqual({
      villageRecords: 1,
      mandalRecords: 1,
      activeSchemes: 3,
      activeServices: 2,
    });
    expect(result.body.data.villages[0]).toMatchObject({
      id: "village-id",
      name: "Sample Hamlet",
      isSampleData: true,
    });
    expect(result.body.data.announcements[0]).toMatchObject({
      id: "announcement-id",
      village: { name: "Sample Hamlet" },
      isSampleData: true,
    });
    expect(announcementModel.find).toHaveBeenCalledWith(expect.objectContaining({
      villageId: { $in: [village._id] },
      audience: "everyone",
      status: "published",
      isSampleData: { $ne: true },
      officialSourceUrl: /^https:\/\//i,
      lastVerifiedAt: { $lte: expect.any(Date) },
    }));
    expect(villageModel.find).toHaveBeenCalledWith({
      isActive: true,
      district: { $regex: /Alluri\s+Sitharama Raju/i },
    });
  });

  test("returns an explicit weather fallback when a village has no coordinates", async () => {
    villageModel.findOne.mockReturnValue(query({ latitude: null, longitude: null }));
    const result = response();

    await getPublicVillageWeather(
      { params: { villageId: "64b000000000000000000001" } },
      result,
    );

    expect(result.statusCode).toBe(200);
    expect(result.body.data.weather).toBeNull();
    expect(result.body.data.unavailableReason).toMatch(/coordinates/i);
    expect(getCurrentWeather).not.toHaveBeenCalled();
  });

  test("returns only active facilities for an active village", async () => {
    const facilities = [{
      _id: { toString: () => "facility-id" },
      name: "Sample clinic",
      type: "health",
      address: "Sample address",
      isSampleData: true,
    }];
    villageModel.findOne.mockReturnValue(query({ latitude: null, longitude: null }));
    facilityModel.find.mockReturnValue(query(facilities));
    const result = response();

    await getPublicVillageFacilities(
      { params: { villageId: "64b000000000000000000001" } },
      result,
    );

    expect(result.statusCode).toBe(200);
    expect(result.body.data[0]).toMatchObject({ id: "facility-id", name: "Sample clinic" });
    expect(facilityModel.find).toHaveBeenCalledWith({
      villageId: "64b000000000000000000001",
      isActive: true,
    });
  });
});
