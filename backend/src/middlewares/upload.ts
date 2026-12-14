import type { RequestHandler } from "express";
import multer from "multer";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_SIZE_MB } from "../config/constants";
import { deleteUploadFiles, saveOptimizedImage, uploadRoot } from "../lib/imageStorage";
import { MESSAGES } from "../shared/constants";
import { ApiError } from "../shared/utils/ApiError";

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024,
    files: 1,
    fields: 20,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      cb(ApiError.badRequest(MESSAGES.UPLOAD_INVALID_TYPE));
      return;
    }
    cb(null, true);
  },
});

export function uploadImage(field: string): RequestHandler[] {
  return [
    upload.single(field),
    async (req, res, next) => {
      const file = req.file;
      if (!file) {
        next();
        return;
      }

      try {
        const saved = await saveOptimizedImage(file.buffer, file.originalname);

        file.filename = saved.filename;
        file.path = saved.path;
        file.destination = uploadRoot;
        file.mimetype = "image/webp";
        file.size = saved.size;

        res.once("finish", () => {
          if (res.statusCode >= 400) {
            void deleteUploadFiles(saved.files);
          }
        });

        next();
      } catch (error) {
        next(error);
      }
    },
  ];
}

export { uploadRoot };
