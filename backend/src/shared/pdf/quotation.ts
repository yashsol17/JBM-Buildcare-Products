import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import PDFDocument from "pdfkit";
import { QuotationStatus } from "@prisma/client";

const BORDER = "#000000";
const MUTED = "#444444";
const INK = "#000000";
const BRAND = "#214B8F";

// Same asset the tax invoice uses — resolved relative to this module so it
// works whether this runs from src/ via tsx or from the compiled dist/.
const LOGO_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../assets/dolphin-mark.png"
);

/**
 * A lightweight duplicate of the company block in shared/pdf/invoice.ts —
 * kept separate on purpose rather than shared, so a change to the tax
 * invoice (a legal document) can never accidentally affect this one, and
 * vice versa.
 */
const COMPANY = {
  name: "JBM BUILDCARE PRODUCTS",
  tagline: "Quality Products for a Better Tomorrow",
  addressLine: "Sr No-20, Kiwale Gaon, Dehuroad, Pune - 412101, Maharashtra",
  gstin: "27EHDPM8440L1ZV",
  phone: "+91 85303 86363",
  email: "JBMBUILDCAREPRODUCT@GMAIL.COM",
};

/**
 * Every rate on a quotation is GST-inclusive, matching how the storefront's
 * own catalogue prices and the tax invoice work — so the tax shown here is
 * extracted out of the total, not added on top of it.
 */
const GST_RATE = 0.18;
const round2 = (n: number) => Math.round(n * 100) / 100;

const formatMoney = (value: number | { toString(): string }) =>
  `Rs. ${Number(value.toString()).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_LABELS: Record<QuotationStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  VIEWED: "Viewed",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

interface QuotationForPdf {
  quotationNumber: string;
  status: QuotationStatus;
  customerName: string;
  companyName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  gstin: string | null;
  shippingLine1: string | null;
  shippingLine2: string | null;
  shippingCity: string | null;
  shippingState: string | null;
  shippingPostalCode: string | null;
  notes: string | null;
  validUntil: Date | null;
  creditPeriod: string | null;
  subtotal: { toString(): string };
  transportCharge: { toString(): string };
  total: { toString(): string };
  createdAt: Date;
  items: {
    productName: string;
    variantLabel: string | null;
    sku: string | null;
    quantity: number;
    rate: { toString(): string };
    discountPercent: number;
    lineTotal: { toString(): string };
  }[];
}

const LEFT = 40;
const RIGHT = 555;
const WIDTH = RIGHT - LEFT;

const COL = {
  sl: LEFT,
  desc: LEFT + 28,
  qty: LEFT + 270,
  rate: LEFT + 330,
  disc: LEFT + 400,
  amount: LEFT + 450,
  end: RIGHT,
};

export const buildQuotationPdf = (quotation: QuotationForPdf): PDFKit.PDFDocument => {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 40, bottom: 40, left: LEFT, right: 40 },
  });

  const line = (x1: number, y1: number, x2: number, y2: number) =>
    doc.moveTo(x1, y1).lineTo(x2, y2).strokeColor(BORDER).lineWidth(0.7).stroke();

  const box = (x: number, y: number, w: number, h: number) =>
    doc.rect(x, y, w, h).strokeColor(BORDER).lineWidth(0.7).stroke();

  /* ---------------- Header ---------------- */

  if (existsSync(LOGO_PATH)) {
    try {
      doc.image(LOGO_PATH, LEFT, 36, { width: 40 });
    } catch {
      // A missing/unreadable logo file must never break PDF generation.
    }
  }

  doc
    .font("Helvetica-Bold")
    .fontSize(16)
    .fillColor(BRAND)
    .text(COMPANY.name, LEFT + 50, 38, { width: WIDTH - 50 });
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text(COMPANY.tagline, LEFT + 50, 58, { width: WIDTH - 50 })
    .text(COMPANY.addressLine, LEFT + 50, 70, { width: WIDTH - 50 })
    .text(`GSTIN: ${COMPANY.gstin}   Phone: ${COMPANY.phone}   Email: ${COMPANY.email}`, LEFT + 50, 82, {
      width: WIDTH - 50,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(20)
    .fillColor(INK)
    .text("QUOTATION", LEFT, 108, { width: WIDTH, align: "right" });
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text(quotation.quotationNumber, LEFT, 130, { width: WIDTH, align: "right" });

  line(LEFT, 148, RIGHT, 148);

  /* ---------------- Customer + meta block ---------------- */

  const META_TOP = 158;
  const META_H = quotation.creditPeriod ? 116 : 90;
  box(LEFT, META_TOP, WIDTH, META_H);
  line(LEFT + WIDTH * 0.6, META_TOP, LEFT + WIDTH * 0.6, META_TOP + META_H);

  let y = META_TOP + 10;
  const leftColW = WIDTH * 0.6 - 20;
  doc.font("Helvetica-Bold").fontSize(9).fillColor(MUTED).text("QUOTATION FOR", LEFT + 10, y);
  y += 13;
  doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text(quotation.customerName, LEFT + 10, y, {
    width: leftColW,
  });
  y += 14;
  if (quotation.companyName) {
    doc.font("Helvetica").fontSize(9).fillColor(INK).text(quotation.companyName, LEFT + 10, y, {
      width: leftColW,
    });
    y += 12;
  }
  const addressBits = [
    quotation.shippingLine1,
    quotation.shippingLine2,
    [quotation.shippingCity, quotation.shippingState, quotation.shippingPostalCode]
      .filter(Boolean)
      .join(", "),
  ].filter(Boolean);
  if (addressBits.length > 0) {
    doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(addressBits.join("\n"), LEFT + 10, y, {
      width: leftColW,
    });
    y += addressBits.length * 11 + 2;
  }
  const contactBits = [
    quotation.contactPhone ? `Phone: ${quotation.contactPhone}` : null,
    quotation.contactEmail ? `Email: ${quotation.contactEmail}` : null,
    quotation.gstin ? `GSTIN: ${quotation.gstin}` : null,
  ].filter(Boolean) as string[];
  if (contactBits.length > 0) {
    doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(contactBits.join("   "), LEFT + 10, y, {
      width: leftColW,
    });
  }

  const metaX = LEFT + WIDTH * 0.6 + 10;
  const metaW = WIDTH * 0.4 - 20;
  const metaRow = (label: string, value: string, rowY: number) => {
    doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(label, metaX, rowY, { width: metaW });
    doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(value, metaX, rowY + 11, { width: metaW });
  };
  metaRow("Date", quotation.createdAt.toLocaleDateString("en-IN"), META_TOP + 10);
  metaRow(
    "Valid Until",
    quotation.validUntil ? quotation.validUntil.toLocaleDateString("en-IN") : "-",
    META_TOP + 36
  );
  metaRow("Status", STATUS_LABELS[quotation.status], META_TOP + 62);
  if (quotation.creditPeriod) {
    metaRow("Credit Period", quotation.creditPeriod, META_TOP + 88);
  }

  /* ---------------- Items table ---------------- */

  const ITEMS_TOP = META_TOP + META_H + 16;
  const HEADER_H = 20;

  const caption = (text: string, x: number, rowY: number, w: number, align: "left" | "right" = "left") =>
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#FFFFFF")
      .text(text, x + 4, rowY + 6, { width: w - 8, align, lineBreak: false });

  doc.rect(LEFT, ITEMS_TOP, WIDTH, HEADER_H).fillColor(BRAND).fill();
  caption("SR", COL.sl, ITEMS_TOP, COL.desc - COL.sl);
  caption("PRODUCT / DESCRIPTION", COL.desc, ITEMS_TOP, COL.qty - COL.desc);
  caption("QTY", COL.qty, ITEMS_TOP, COL.rate - COL.qty, "right");
  caption("RATE", COL.rate, ITEMS_TOP, COL.disc - COL.rate, "right");
  caption("DISC %", COL.disc, ITEMS_TOP, COL.amount - COL.disc, "right");
  caption("AMOUNT", COL.amount, ITEMS_TOP, COL.end - COL.amount, "right");

  let rowY = ITEMS_TOP + HEADER_H;
  const ROW_H = 20;

  quotation.items.forEach((item, index) => {
    if (rowY > 740) {
      doc.addPage();
      rowY = 40;
    }

    doc.fillColor(INK).font("Helvetica").fontSize(9);
    doc.text(String(index + 1), COL.sl + 4, rowY + 5, { width: COL.desc - COL.sl - 8 });

    doc.font("Helvetica-Bold").text(item.productName, COL.desc + 4, rowY + 4, {
      width: COL.qty - COL.desc - 8,
      lineBreak: false,
    });
    const subLine = [item.variantLabel, item.sku].filter(Boolean).join(" · ");
    if (subLine) {
      doc.font("Helvetica").fontSize(7.5).fillColor(MUTED).text(subLine, COL.desc + 4, rowY + 14, {
        width: COL.qty - COL.desc - 8,
        lineBreak: false,
      });
    }

    doc.font("Helvetica").fontSize(9).fillColor(INK);
    doc.text(String(item.quantity), COL.qty, rowY + 5, { width: COL.rate - COL.qty - 4, align: "right" });
    doc.text(formatMoney(item.rate), COL.rate, rowY + 5, {
      width: COL.disc - COL.rate - 4,
      align: "right",
    });
    doc.text(item.discountPercent ? `${item.discountPercent}%` : "-", COL.disc, rowY + 5, {
      width: COL.amount - COL.disc - 4,
      align: "right",
    });
    doc.font("Helvetica-Bold").text(formatMoney(item.lineTotal), COL.amount, rowY + 5, {
      width: COL.end - COL.amount - 4,
      align: "right",
    });

    line(LEFT, rowY + ROW_H, RIGHT, rowY + ROW_H);
    rowY += ROW_H;
  });

  box(LEFT, ITEMS_TOP, WIDTH, rowY - ITEMS_TOP);
  line(COL.qty, ITEMS_TOP, COL.qty, rowY);
  line(COL.rate, ITEMS_TOP, COL.rate, rowY);
  line(COL.disc, ITEMS_TOP, COL.disc, rowY);
  line(COL.amount, ITEMS_TOP, COL.amount, rowY);

  /* ---------------- Totals ---------------- */

  const total = Number(quotation.total.toString());
  const transport = Number(quotation.transportCharge.toString());
  const subtotal = Number(quotation.subtotal.toString());
  const taxable = round2(total / (1 + GST_RATE));
  const gstAmount = round2(total - taxable);

  let totalsY = rowY + 14;
  if (totalsY > 700) {
    doc.addPage();
    totalsY = 40;
  }

  const TOTALS_X = LEFT + WIDTH * 0.55;
  const TOTALS_W = WIDTH * 0.45;
  const totalsRow = (label: string, value: string, bold = false) => {
    doc
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(bold ? 10.5 : 9)
      .fillColor(INK)
      .text(label, TOTALS_X, totalsY, { width: TOTALS_W * 0.5 })
      .text(value, TOTALS_X + TOTALS_W * 0.5, totalsY, { width: TOTALS_W * 0.5, align: "right" });
    totalsY += bold ? 18 : 14;
  };

  totalsRow("Items Subtotal", formatMoney(subtotal));
  if (transport > 0) totalsRow("Transport / Delivery", formatMoney(transport));
  totalsRow("Taxable Value", formatMoney(taxable));
  totalsRow(`GST (${Math.round(GST_RATE * 100)}% incl.)`, formatMoney(gstAmount));
  line(TOTALS_X, totalsY, RIGHT, totalsY);
  totalsY += 6;
  totalsRow("Total", formatMoney(total), true);

  /* ---------------- Notes ---------------- */

  let notesY = totalsY + 20;
  if (notesY > 720) {
    doc.addPage();
    notesY = 40;
  }

  if (quotation.notes) {
    doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text("Notes", LEFT, notesY);
    notesY += 13;
    doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(quotation.notes, LEFT, notesY, {
      width: WIDTH,
    });
    notesY = doc.y + 10;
  }

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text(
      "All rates above are inclusive of GST. This is a quotation, not a tax invoice — a formal invoice follows once the order is confirmed.",
      LEFT,
      notesY,
      { width: WIDTH }
    );

  return doc;
};
