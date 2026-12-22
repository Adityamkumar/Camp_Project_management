import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { ApiError } from "../utils/apiError.js";

const uploadDir = path.resolve("public/images");
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const extension = ALLOWED_MIME_TYPES[file.mimetype];
    cb(
      null,
      `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`,
    );
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      return cb(new ApiError(400, `Invalid file type: ${file.mimetype}`));
    }
    cb(null, true);
  },
});

export const uploadTaskAttachments = upload.array("attachments", 5);
