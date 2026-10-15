import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import PDFDocument from "pdfkit";

const LOGO_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../assets/dolphin-logo.png"
);

const PAGE_W = 1280;
const PAGE_H = 720;
const MARGIN = 60;

/** One accent per page, cycled through in order — same idea as the original
 *  brochure's one-colour-per-product sections, without hand-picking 44 colours. */
const PALETTE = [
  "#d93d2b", "#1b3a8f", "#0e8f7a", "#c2185b", "#5a8a2a",
  "#b8860b", "#6a1b9a", "#0277bd", "#e65100", "#37474f",
];

export interface BrochureProduct {
  name: string;
  categoryName: string;
  description: string | null;
  packSizes: string[];
  grades: string[];
  enquiryOnly: boolean;
  /** Absolute path to a packaging/product photo, or null to render a text-only card. */
  photoPath: string | null;
}

const drawLogo = (doc: PDFKit.PDFDocument, dark: boolean) => {
  if (!existsSync(LOGO_PATH)) return;
  try {
    doc.image(LOGO_PATH, MARGIN, 28, { width: 90 });
  } catch {
    // Missing logo must never break brochure generation.
  }
  void dark;
};

const drawPageNumber = (doc: PDFKit.PDFDocument, n: number) => {
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#ffffff")
    .opacity(0.75)
    .text(String(n), 0, PAGE_H - 34, { width: PAGE_W, align: "center" });
  doc.opacity(1);
};

export const buildBrochurePdf = (
  products: BrochureProduct[]
): PDFKit.PDFDocument => {
  const doc = new PDFDocument({ size: [PAGE_W, PAGE_H], margin: 0, autoFirstPage: false });

  products.forEach((product, index) => {
    const color = PALETTE[index % PALETTE.length];
    doc.addPage();

    // Full-bleed colour panel.
    doc.rect(0, 0, PAGE_W, PAGE_H).fill(color);

    drawLogo(doc, true);

    const textLeft = MARGIN;
    const textWidth = product.photoPath ? 560 : PAGE_W - MARGIN * 2;
    let y = 150;

    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#ffffff")
      .opacity(0.75)
      .text(product.categoryName.toUpperCase(), textLeft, y, { width: textWidth, characterSpacing: 1.5 });
    doc.opacity(1);
    y += 24;

    doc
      .font("Helvetica-Bold")
      .fontSize(34)
      .fillColor("#ffffff")
      .text(product.name, textLeft, y, { width: textWidth });
    y = doc.y + 24;

    const description = product.description?.trim();
    if (description) {
      doc
        .font("Helvetica")
        .fontSize(13)
        .fillColor("#ffffff")
        .opacity(0.92)
        .text(description, textLeft, y, { width: textWidth, lineGap: 3 });
      doc.opacity(1);
      y = doc.y + 20;
    }

    // Pack size / grade / availability chips.
    const chips: string[] = [];
    if (product.packSizes.length > 0) {
      const grade = product.grades.length > 0 ? ` (Grades: ${product.grades.join(", ")})` : "";
      chips.push(`Pack size: ${product.packSizes.join(", ")}${grade}`);
    }
    if (product.enquiryOnly) chips.push("Availability: Enquiry / quote required");

    for (const chip of chips) {
      const chipH = 26;
      doc.roundedRect(textLeft, y, Math.min(textWidth, doc.widthOfString(chip) + 28), chipH, 13).fillAndStroke(
        "#ffffff",
        "#ffffff"
      );
      doc.font("Helvetica-Bold").fontSize(10.5).fillColor(color).text(chip, textLeft + 14, y + 7.5, {
        width: textWidth,
        lineBreak: false,
      });
      y += chipH + 10;
    }

    if (product.photoPath && existsSync(product.photoPath)) {
      const boxX = 700;
      const boxY = 70;
      const boxW = PAGE_W - boxX - MARGIN;
      const boxH = PAGE_H - boxY * 2;
      doc.roundedRect(boxX, boxY, boxW, boxH, 16).fill("#ffffff");
      try {
        doc.image(product.photoPath, boxX + 24, boxY + 24, {
          fit: [boxW - 48, boxH - 48],
          align: "center",
          valign: "center",
        });
      } catch {
        // A broken/unreadable photo degrades to the plain colour card, not a crash.
      }
    }

    drawPageNumber(doc, index + 1);
  });

  return doc;
};
