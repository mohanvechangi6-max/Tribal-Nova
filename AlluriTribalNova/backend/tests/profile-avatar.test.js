import sharp from "sharp";
import { processProfileAvatar } from "../utils/profileAvatar.js";

describe("profile avatar image processing", () => {
  test("normalizes an accepted image to a square WebP avatar", async () => {
    const png = await sharp({
      create: {
        width: 900,
        height: 600,
        channels: 3,
        background: "#0f6b42",
      },
    }).png().toBuffer();

    const avatar = await processProfileAvatar({ buffer: png, mimetype: "image/png" });
    const metadata = await sharp(avatar).metadata();

    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(512);
    expect(metadata.height).toBe(512);
  });

  test("rejects unsupported MIME types and data that is not a valid image", async () => {
    await expect(processProfileAvatar({
      buffer: Buffer.from("not an image"),
      mimetype: "image/svg+xml",
    })).rejects.toMatchObject({ statusCode: 400 });

    await expect(processProfileAvatar({
      buffer: Buffer.from("not an image"),
      mimetype: "image/png",
    })).rejects.toMatchObject({ statusCode: 400 });
  });
});
