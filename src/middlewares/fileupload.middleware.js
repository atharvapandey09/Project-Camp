import multer from "multer";

const ALLOWED = ["image/png", "image/jpeg", "image/webp"];

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2* 1024 * 1024, files: 5 }, // 5 files of max 2 MB each
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new Error("Only png/jpeg/webp allowed"));
    }
    cb(null, true);
  },
});
