import multer from "multer";
import AppError from "../utils/appError.js";

const acceptedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const complaintImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(request, file, callback) {
    if (!acceptedMimeTypes.has(file.mimetype)) {
      callback(new AppError("Upload a JPEG, PNG, or WebP image", 400));
      return;
    }
    callback(null, true);
  },
});

export default complaintImageUpload;
