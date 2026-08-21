import { toCanvas } from "qrcode";
import { ProductBatch } from "../types/batch.types";

const BRAND_BLUE = "#214B8F";
const MUTED = "#64748b";
const INK = "#1e293b";

const CANVAS_WIDTH = 400;
const QR_SIZE = 280;
const QR_TOP = 84;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

/**
 * The QR carries the batch details as plain text rather than a link, so a
 * scan shows them immediately on any phone — no server, no internet, and
 * nothing to break if the site later moves domain. A printed label outlives
 * any URL that could be baked into it.
 */
export const buildBatchPayload = (batch: ProductBatch) =>
  [
    "JBM BUILDCARE PRODUCTS",
    "Batch Traceability",
    "",
    `Batch No: ${batch.batchNumber}`,
    `Mfg Date: ${formatDate(batch.manufacturingDate)}`,
    `Exp Date: ${formatDate(batch.expiryDate)}`,
  ].join("\n");

export const renderBatchLabel = async (
  batch: ProductBatch
): Promise<HTMLCanvasElement> => {
  const qrCanvas = await toCanvas(buildBatchPayload(batch), {
    width: QR_SIZE,
    margin: 1,
  });

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = QR_TOP + QR_SIZE + 130;

  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.fillStyle = BRAND_BLUE;
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("JBM Buildcare Products", canvas.width / 2, 36);

  ctx.fillStyle = MUTED;
  ctx.font = "12px sans-serif";
  ctx.fillText("Batch Traceability", canvas.width / 2, 56);

  const qrX = (canvas.width - QR_SIZE) / 2;
  ctx.drawImage(qrCanvas, qrX, QR_TOP, QR_SIZE, QR_SIZE);

  let y = QR_TOP + QR_SIZE + 32;
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(`Batch No: ${batch.batchNumber}`, 30, y);

  y += 26;
  ctx.font = "14px sans-serif";
  ctx.fillText(`Mfg Date: ${formatDate(batch.manufacturingDate)}`, 30, y);

  y += 24;
  ctx.fillText(`Exp Date: ${formatDate(batch.expiryDate)}`, 30, y);

  return canvas;
};
