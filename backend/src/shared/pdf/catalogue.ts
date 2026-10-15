import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import PDFDocument from "pdfkit";

const LOGO_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../assets/dolphin-logo.png"
);

const LEFT = 50;
const RIGHT = 545;
const WIDTH = RIGHT - LEFT;
const TOP_MARGIN = 50;
const BOTTOM_MARGIN = 60;
const PAGE_H = 842;

const NAVY = "#1b3a6b";
const INK = "#1f2937";
const MUTED = "#6b7280";

export interface CatalogueProduct {
  name: string;
  /** English description only — this is a public brochure, not a per-language page. */
  description: string | null;
  enquiryOnly: boolean;
  /** Deduplicated, size-ordered display strings, e.g. ["1 kg", "5 kg", "20 kg"]. */
  packSizes: string[];
  /** Deduplicated, naturally-ordered grade labels, e.g. ["10 mm", "20 mm"]. Empty for ungraded products. */
  grades: string[];
}

export interface CatalogueCategory {
  name: string;
  products: CatalogueProduct[];
}

/**
 * Draws the same repeating diagonal "JBM BUILDCARE PRODUCTS" watermark on
 * every page — low-opacity so it never competes with the actual listing
 * text, same navy as the rest of the document rather than a generic grey.
 */
const drawWatermark = (doc: PDFKit.PDFDocument) => {
  doc.save();
  doc.opacity(0.055);
  doc.font("Helvetica-Bold").fontSize(42).fillColor(NAVY);

  // y + the line's own height must stay within the page — PDFKit auto-adds
  // a page the moment a text() call's computed bottom edge exceeds the
  // current page, even when the text is only visually pushed off-page by
  // the rotation around it. This was silently doubling the catalogue's page
  // count on every run until the bound was tightened to PAGE_H - 70.
  for (let y = 30; y < PAGE_H - 70; y += 150) {
    doc.save();
    doc.rotate(-35, { origin: [297.5, y] });
    doc.text("JBM BUILDCARE PRODUCTS", -150, y, {
      width: 900,
      align: "center",
      lineBreak: false,
    });
    doc.restore();
  }

  doc.restore();
  doc.opacity(1);
  // Rotated text() calls leave doc.y set to a bogus value computed under
  // the rotation transform (sometimes far past the page bottom), which
  // then makes the very next normal text() call think it needs to
  // auto-paginate. Reset the cursor since watermark text never participates
  // in the document's real flow.
  doc.y = TOP_MARGIN;
};

/** Centered "Page N" at the bottom of every page — the one thing explicitly
 *  called out to get right, so it's its own small function rather than
 *  inline code that's easy to accidentally only call from one place. */
const drawPageNumber = (doc: PDFKit.PDFDocument, pageNumber: number) => {
  // The page number sits inside the bottom margin by design (it's a
  // footer). PDFKit auto-paginates the instant a text() call's computed
  // bottom edge crosses (page height - bottom margin), regardless of
  // whether it's still physically on the page — so the margin has to be
  // relaxed for this one draw, then put back.
  const originalBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text(String(pageNumber), LEFT, PAGE_H - 38, {
      width: WIDTH,
      align: "center",
    });
  doc.page.margins.bottom = originalBottom;
};

const drawRunningLogo = (doc: PDFKit.PDFDocument) => {
  if (!existsSync(LOGO_PATH)) return;
  try {
    doc.image(LOGO_PATH, 297.5 - 55, TOP_MARGIN - 10, { width: 110 });
  } catch {
    // A missing/unreadable logo file should never break catalogue generation.
  }
};

export const buildCataloguePdf = (
  categories: CatalogueCategory[]
): PDFKit.PDFDocument => {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: TOP_MARGIN, bottom: BOTTOM_MARGIN, left: LEFT, right: 50 },
    autoFirstPage: false,
  });

  let pageNumber = 0;
  let y = 0;

  const newPage = () => {
    doc.addPage();
    pageNumber += 1;
    drawWatermark(doc);
    drawRunningLogo(doc);
    drawPageNumber(doc, pageNumber);
    y = TOP_MARGIN + 110;
  };

  /** Starts a fresh page if the given height wouldn't fit before the bottom
   *  margin on the current one. */
  const ensureSpace = (height: number) => {
    if (y + height > PAGE_H - BOTTOM_MARGIN) newPage();
  };

  newPage();

  // Title block — page 1 only, matching the reference (later pages carry
  // just the small running logo, not a repeated title).
  doc
    .font("Helvetica-Bold")
    .fontSize(24)
    .fillColor(INK)
    .text("JBM Buildcare Products", LEFT, y, { width: WIDTH, align: "center" });
  y += 32;
  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor(MUTED)
    .text(
      "Complete product catalogue — bonding agents, plasters, paints and wall finishing solutions",
      LEFT,
      y,
      { width: WIDTH, align: "center" }
    );
  y += 34;

  let itemNumber = 0;

  for (const category of categories) {
    if (category.products.length === 0) continue;

    ensureSpace(40);

    doc.rect(LEFT, y, WIDTH, 26).fill(NAVY);
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#ffffff")
      .text(category.name, LEFT + 10, y + 6, { width: WIDTH - 20 });
    y += 40;

    for (const product of category.products) {
      itemNumber += 1;

      const title = `${itemNumber}. ${product.name} :`;
      const description = product.description?.trim() || "";

      doc.font("Helvetica-Bold").fontSize(11);
      const titleH = doc.heightOfString(title, { width: WIDTH });

      doc.font("Helvetica").fontSize(10);
      const descH = description
        ? doc.heightOfString(description, { width: WIDTH, lineGap: 1.5 })
        : 0;

      const metaLineCount =
        (product.packSizes.length > 0 ? 1 : 0) +
        (product.enquiryOnly ? 1 : 0);
      const metaH = metaLineCount * 13;

      const blockH = titleH + (descH ? descH + 4 : 0) + metaH + 14;
      ensureSpace(blockH);

      doc.font("Helvetica-Bold").fontSize(11).fillColor(NAVY);
      doc.text(title, LEFT, y, { width: WIDTH });
      y += titleH + 2;

      if (description) {
        doc.font("Helvetica").fontSize(10).fillColor(INK);
        doc.text(description, LEFT, y, { width: WIDTH, lineGap: 1.5 });
        y += descH + 4;
      }

      if (product.packSizes.length > 0) {
        const grade =
          product.grades.length > 0 ? `  |  Grade: ${product.grades.join(", ")}` : "";
        doc.font("Helvetica-Bold").fontSize(9.5).fillColor(INK);
        doc.text("Pack size: ", LEFT, y, { continued: true });
        doc.font("Helvetica").fontSize(9.5).fillColor(MUTED);
        doc.text(`${product.packSizes.join(", ")}${grade}`, { width: WIDTH });
        y += 13;
      }

      if (product.enquiryOnly) {
        doc.font("Helvetica-Bold").fontSize(9.5).fillColor(INK);
        doc.text("Availability: ", LEFT, y, { continued: true });
        doc.font("Helvetica").fontSize(9.5).fillColor(MUTED);
        doc.text("Enquiry / quote required", { width: WIDTH });
        y += 13;
      }

      y += 10;
    }

    y += 4;
  }

  return doc;
};
