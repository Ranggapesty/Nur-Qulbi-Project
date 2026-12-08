import multer from "multer";
import path from "path";
import fs from "fs";
import { env } from "../config/env";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_SIZE_MB } from "../config/constants";
import { ApiError } from "../shared/utils/ApiError";
import { MESSAGES } from "../shared/constants";

const uploadRoot = path.resolve(env.UPLOAD_DIR);

if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadRoot);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    cb(null, `${base || "image"}-${unique}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if ((ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(ApiError.badRequest(MESSAGES.UPLOAD_INVALID_TYPE));
    }
  },
});

export { uploadRoot };
