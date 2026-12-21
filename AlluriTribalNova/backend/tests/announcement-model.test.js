import mongoose from "mongoose";
import Announcement from "../models/Announcement.js";

describe("announcement verification metadata", () => {
  const requiredFields = {
    title: "Test notice",
    body: "Test details",
    villageId: new mongoose.Types.ObjectId(),
    createdBy: new mongoose.Types.ObjectId(),
  };

  test("requires an HTTPS source and verification date together", async () => {
    const verified = new Announcement({
      ...requiredFields,
      officialSourceUrl: "https://source.example/notice",
      lastVerifiedAt: new Date(),
    });
    await expect(verified.validate()).resolves.toBeUndefined();

    const incomplete = new Announcement({
      ...requiredFields,
      officialSourceUrl: "https://source.example/notice",
    });
    await expect(incomplete.validate()).rejects.toThrow(/provided together/i);
  });
});
