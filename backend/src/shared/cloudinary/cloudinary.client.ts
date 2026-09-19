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

interface VideoUploadResult extends UploadResult {
  posterUrl: string;
}

/**
 * Product videos. Uploaded in chunks (`upload_large_stream`) because a video
 * can be tens of megabytes — a single request that size is the sort of thing
 * that fails on a slow connection halfway through (`upload_chunked_stream`
 * sends it in pieces, retrying each). The original file is kept
 * and served as-is: asking Cloudinary to transcode a large video on demand can
 * answer "still processing" to the first viewer, which would show as a broken
 * player.
 */
export const uploadVideo = (
  buffer: Buffer,
  folder: string
): Promise<VideoUploadResult> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_chunked_stream(
      { folder, resource_type: "video", chunk_size: 6_000_000 },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary video upload failed:", error);
          reject(new AppError("Video upload failed", 502, "VIDEO_UPLOAD_FAILED"));
          return;
        }

        // A single still frame (the first second) as a small JPEG, for the
        // gallery thumbnail and the player's poster.
        const posterUrl = cloudinary.url(result.public_id, {
          resource_type: "video",
          format: "jpg",
          secure: true,
          transformation: [
            { start_offset: "1", width: 800, crop: "limit", quality: "auto" },
          ],
        });

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          posterUrl,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteVideo = async (publicId: string): Promise<void> => {
  await cloudinary.uploader
    // invalidate: also drop the CDN's cached copies, so a removed video stops
    // being served instead of lingering until the cache expires.
    .destroy(publicId, { resource_type: "video", invalidate: true })
    .catch((error) => {
      console.error("Cloudinary video delete failed:", error);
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
