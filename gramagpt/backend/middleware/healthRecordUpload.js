import multer from "multer";
import AppError from "../utils/appError.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter(request, file, callback) {
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.mimetype)) return callback(new AppError("Upload a PDF, JPEG, or PNG report", 400));
    return callback(null, true);
  },
});

export default upload;
