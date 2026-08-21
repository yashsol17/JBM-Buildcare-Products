import { v2 as cloudinary } from "cloudinary";

import { config } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

interface UploadResult {
  url: string;
  publicId: string;
}

export const uploadImage = (
  buffer: Buffer,
  folder: string
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload failed:", error);
          reject(new AppError("Image upload failed", 502, "IMAGE_UPLOAD_FAILED"));
          return;
        }

        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );

    stream.end(buffer);
  });
};

export const deleteImage = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId).catch((error) => {
    console.error("Cloudinary delete failed:", error);
  });
};

/**
 * Non-image assets (currently the technical data sheet PDFs). Uploaded as
 * `raw` so Cloudinary stores and serves the file untouched — the `image`
 * resource type would try to rasterise a PDF, and PDF delivery under that
 * type is blocked by default on new accounts.
 */
export const uploadRawFile = (
  buffer: Buffer,
  folder: string,
  filename: string
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "raw",
        public_id: filename,
        // Without this a re-upload under the same name is rejected rather
        // than replacing the previous revision of the sheet.
        overwrite: true,
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary raw upload failed:", error);
          reject(new AppError("File upload failed", 502, "FILE_UPLOAD_FAILED"));
          return;
        }

        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );

    stream.end(buffer);
  });
};

export const deleteRawFile = async (publicId: string): Promise<void> => {
  await cloudinary.uploader
    .destroy(publicId, { resource_type: "raw" })
    .catch((error) => {
      console.error("Cloudinary raw delete failed:", error);
    });
};
