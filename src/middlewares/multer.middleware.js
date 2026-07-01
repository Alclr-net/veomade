import multer from "multer";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
const currentFile = fileURLToPath(import.meta.url);
const rootDir = path.dirname(path.dirname(path.dirname(currentFile)));

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(rootDir, "public", "temp"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}_${Math.random()}${ext}`);
  },
});
const avatarFilterCriteria = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb("invalid file uploads", false);
  }
};
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(rootDir, "public", "temp"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}_${Math.random()}${ext}`);
  },
});
const videoFilterCriteria = (req, file, cb) => {
  if (file.mimetype.startsWith("video/mp4")) {
    cb(null, true);
  } else {
    cb("invalid file uploads", false);
  }
};
export const avatarUploads = multer({
  storage: avatarStorage,
  fileFilter: avatarFilterCriteria,
  limits: { filesize: 5 * 1024 * 1024 },
});
export const videoUploads = multer({
  storage: videoStorage,
  fileFilter: videoFilterCriteria,
});
