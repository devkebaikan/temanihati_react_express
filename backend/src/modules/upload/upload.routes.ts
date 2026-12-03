import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Router } from "express";
import multer from "multer";
import sharp from "sharp";
import { requireAuth } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

type DetectedImageType = "jpeg" | "png" | "webp";

function detectImageSignature(buffer: Buffer): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      cb(
        new AppError(
          "Hanya file gambar JPG, PNG, atau WEBP yang diperbolehkan",
          400,
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadRouter = Router();

uploadRouter.post("/", requireAuth, upload.single("file"), async (req, res) => {
  if (!req.file) {
    throw new AppError("File gambar wajib dipilih", 400);
  }

  const detected = detectImageSignature(req.file.buffer);
  if (!detected) {
    throw new AppError(
      "File tidak valid atau bukan gambar asli (JPG/PNG/WEBP)",
      400,
    );
  }

  let sanitizedBuffer: Buffer;
  let ext: string;

  try {
    const pipeline = sharp(req.file.buffer, { failOn: "error" })
      .rotate()
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true });

    if (detected === "png") {
      sanitizedBuffer = await pipeline.png({ compressionLevel: 9 }).toBuffer();
      ext = ".png";
    } else if (detected === "webp") {
      sanitizedBuffer = await pipeline.webp({ quality: 88 }).toBuffer();
      ext = ".webp";
    } else {
      sanitizedBuffer = await pipeline.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
      ext = ".jpg";
    }
  } catch {
    throw new AppError(
      "Gambar rusak atau mengandung format yang tidak didukung",
      400,
    );
  }

  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(targetPath, sanitizedBuffer);

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  const url = `${baseUrl}/uploads/${filename}`;

  res.status(201).json({
    success: true,
    message: "Gambar berhasil diverifikasi dan diunggah",
    data: {
      url,
      filename,
      size: sanitizedBuffer.length,
    },
  });
});
