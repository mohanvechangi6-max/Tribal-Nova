import sharp from "sharp";
import AppError from "./appError.js";

const imageFormats = new Map([
  ["image/jpeg", "jpeg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export async function processProfileAvatar(file) {
  const expectedFormat = imageFormats.get(file?.mimetype);
  if (!file?.buffer?.length || !expectedFormat) {
    throw new AppError("Upload a JPEG, PNG, or WebP image", 400);
  }

  let metadata;
  try {
    metadata = await sharp(file.buffer, {
      failOn: "error",
      limitInputPixels: 40_000_000,
    }).metadata();
  } catch {
    throw new AppError("The uploaded profile photo is not a valid image", 400);
  }

  if (metadata.format !== expectedFormat) {
    throw new AppError("The uploaded profile photo is not a valid image", 400);
  }

  try {
    return await sharp(file.buffer, {
      failOn: "error",
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize(512, 512, { fit: "cover" })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
  } catch {
    throw new AppError("The uploaded profile photo could not be processed", 400);
  }
}
