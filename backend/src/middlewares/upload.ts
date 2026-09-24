import multer from "multer";

import { AppError } from "../shared/errors/AppError.js";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

// Explicit allowlist rather than "image/*" — that wildcard also matches
// image/svg+xml, and an SVG can carry an embedded <script> that executes if
// the file is ever opened directly or rendered outside a plain <img> tag.
// Raster formats have no equivalent script-execution surface.
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError("Only JPEG, PNG, WEBP or GIF images are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }

    cb(null, true);
  },
});

export const MAX_VIDEO_SIZE_MB = 50;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

// The mime type is only what the client claims; the service checks the file's
// real signature too. .mov is what iPhones record, hence quicktime.
const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

// Held in memory while it is streamed on to Cloudinary, so the cap also
// protects the server's RAM, not just Cloudinary storage.
export const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_VIDEO_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError("Only MP4, WEBM or MOV videos are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }

    cb(null, true);
  },
});

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

// Technical data sheets are PDFs only. The mime type is checked here and the
// magic bytes are checked again at the service layer — a client can set any
// Content-Type it likes, so this alone is not a real gate.
export const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(new AppError("Only PDF files are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }

    cb(null, true);
  },
});

const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

// A customer document (GST certificate, signed PO, ID proof) is either a
// scanned image or a PDF — never a raw Office file, which the datasheet
// upload doesn't need to worry about but this one, coming from a phone
// camera roll or a scanner, realistically does.
const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_DOCUMENT_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError("Only PDF, JPEG, PNG or WEBP files are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }

    cb(null, true);
  },
});

const MAX_CSV_SIZE_BYTES = 2 * 1024 * 1024;

// Browsers send varying mime types for .csv depending on OS/app of origin —
// allowlist the realistic set rather than accepting anything. The actual
// content still goes through csv-parse afterward regardless.
const ALLOWED_CSV_MIME_TYPES = new Set([
  "text/csv",
  "application/vnd.ms-excel",
  "text/plain",
  "application/octet-stream",
]);

export const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CSV_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_CSV_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError("Only CSV files are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }

    cb(null, true);
  },
});
