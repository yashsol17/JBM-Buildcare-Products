import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import PDFDocument from "pdfkit";
import { OrderStatus } from "@prisma/client";

const BORDER = "#000000";
const MUTED = "#444444";
const INK = "#000000";

/**
 * Resolved relative to this module rather than cwd, so it works whether we're
 * running from src/ via tsx or from the compiled dist/ — both sit three levels
 * below the package root, where assets/ lives.
 */
const LOGO_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../assets/dolphin-mark.png"
);

/** Static seller details, as they appear on the company's printed stationery. */
const COMPANY = {
  name: "JBM BUILDCARE PRODUCTS",
  addressLines: ["Sr No-20, Kiwale Gaon, Dehuroad"],
  gstin: "27EHDPM8440L1ZV",
  stateName: "Maharashtra, Code : 27",
  /** Lowercased for the intra-state comparison that picks CGST+SGST vs IGST. */
  state: "maharashtra",
  email: "jbmbuildcareproduct@gmail.com",
  bank: {
    holder: "JBM BUILDCARE PRODUCTS (23-24)",
    name: "IDFC FIRST BANK (INDIA) - 70000636363",
    accountNo: "70000636363",
    branchIfsc: "NIGDI & IDFB0041371",
  },
};

/**
 * Catalogue prices are GST-inclusive, so the tax shown on the invoice is
 * extracted out of the line totals rather than added on top — that keeps the
 * invoice total equal to what the customer was actually charged at checkout,
 * including for orders placed before this was added.
 */
const GST_RATE = 0.18;

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Payment Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

interface InvoiceOrder {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: string;
  total: { toString(): string };
  notes: string | null;
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  createdAt: Date;
  items: {
    productName: string;
    variantLabel: string;
    sku: string;
    hsnCode: string | null;
    unitPrice: { toString(): string };
    quantity: number;
    lineTotal: { toString(): string };
    batchNumber: string | null;
  }[];
  user: { firstName: string; lastName: string; email: string };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const formatMoney = (value: number | { toString(): string }) =>
  Number(value.toString()).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* -----------------------------------------------------------
   GST summary, grouped by HSN/SAC
   ----------------------------------------------------------- */

interface GstRow {
  hsn: string;
  taxable: number;
  /** CGST when intra-state, IGST otherwise. */
  tax1: number;
  /** SGST when intra-state, unused otherwise. */
  tax2: number;
  totalTax: number;
}

const buildGstRows = (order: InvoiceOrder, intraState: boolean): GstRow[] => {
  const byHsn = new Map<string, number>();

  for (const item of order.items) {
    const key = item.hsnCode ?? "-";
    byHsn.set(key, (byHsn.get(key) ?? 0) + Number(item.lineTotal.toString()));
  }

  return [...byHsn.entries()].map(([hsn, inclusive]) => {
    const taxable = round2(inclusive / (1 + GST_RATE));
    const totalTax = round2(inclusive - taxable);
    // Halving the extracted tax (rather than computing each half from the
    // taxable value) guarantees CGST + SGST adds back to exactly totalTax.
    const tax1 = intraState ? round2(totalTax / 2) : totalTax;
    const tax2 = intraState ? round2(totalTax - tax1) : 0;

    return { hsn, taxable, tax1, tax2, totalTax };
  });
};

/* -----------------------------------------------------------
   Amount in words (Indian numbering — lakh/crore, not million)
   ----------------------------------------------------------- */

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];

const TENS = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty",
  "Ninety",
];

const below100 = (n: number): string =>
  n < 20
    ? ONES[n]
    : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`;

const below1000 = (n: number): string =>
  [
    n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : "",
    n % 100 ? below100(n % 100) : "",
  ]
    .filter(Boolean)
    .join(" ");

const toIndianWords = (n: number): string => {
  if (n === 0) return "Zero";

  const parts = [
    Math.floor(n / 10000000),
    Math.floor((n % 10000000) / 100000),
    Math.floor((n % 100000) / 1000),
  ];

  return [
    parts[0] ? `${toIndianWords(parts[0])} Crore` : "",
    parts[1] ? `${below100(parts[1])} Lakh` : "",
    parts[2] ? `${below100(parts[2])} Thousand` : "",
    n % 1000 ? below1000(n % 1000) : "",
  ]
    .filter(Boolean)
    .join(" ");
};

const amountInWords = (value: number): string => {
  const rupees = Math.floor(round2(value));
  const paise = Math.round((round2(value) - rupees) * 100);

  return paise > 0
    ? `INR ${toIndianWords(rupees)} and ${below100(paise)} paise Only`
    : `INR ${toIndianWords(rupees)} Only`;
};

/* -----------------------------------------------------------
   Layout constants
   ----------------------------------------------------------- */

const LEFT = 40;
const RIGHT = 555;
const MID_X = 340;
const MID_SPLIT = 447.5;

// SKU and batch render as sub-lines under the product name, which frees the
// width for the HSN/SAC and Disc. % columns without truncating either.
const COL = {
  sl: 40,
  desc: 66,
  hsn: 238,
  qty: 288,
  rate: 336,
  per: 396,
  disc: 432,
  amount: 468,
  end: 555,
};

const ITEMS_TOP = 310;
const ITEMS_HEADER_H = 22;

export const buildInvoicePdf = (order: InvoiceOrder): PDFKit.PDFDocument => {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 40, bottom: 20, left: LEFT, right: 40 },
  });

  const intraState =
    order.shippingState.trim().toLowerCase() === COMPANY.state;
  const gstRows = buildGstRows(order, intraState);

  /* The GST summary's height depends on how many HSN groups there are —
     computed here since it feeds into the footer-stack height check below,
     long before the GST summary itself is actually drawn. */
  const GST_H = 16 + gstRows.length * 13 + 15;

  /* Combined height of everything from the Total row through the trailing
     "Computer Generated Invoice" line — used once the items loop finishes to
     decide whether that footer stack still fits below the items table on
     this page, or needs a fresh one. Keep in sync with the fixed box/line
     heights those sections actually use further down (22 total row + 32
     words box + GST_H + 24 tax-words box + 88 declaration/bank box + 44
     signature box + 24 margin before the trailing text). */
  const FOOTER_STACK_H = 22 + 32 + GST_H + 24 + 88 + 44 + 24;
  const PAGE_BOTTOM = 822;

  const line = (x1: number, y1: number, x2: number, y2: number) =>
    doc.moveTo(x1, y1).lineTo(x2, y2).strokeColor(BORDER).lineWidth(0.7).stroke();

  const box = (x: number, y: number, w: number, h: number) =>
    doc.rect(x, y, w, h).strokeColor(BORDER).lineWidth(0.7).stroke();

  /**
   * Truncates to what actually fits the given width under the current font.
   * PDFKit breaks on hyphens even with lineBreak disabled, so long SKUs and
   * order numbers would otherwise wrap into the row below; its own `ellipsis`
   * option truncates at that first break rather than filling the column.
   */
  const fit = (text: string, width: number): string => {
    if (doc.widthOfString(text) <= width) return text;

    let out = text;
    while (out.length > 1 && doc.widthOfString(`${out}...`) > width) {
      out = out.slice(0, -1);
    }
    return `${out}...`;
  };

  /** Small grey caption, as used for every cell heading in the reference. */
  const caption = (text: string, x: number, y: number, w: number) =>
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(text, x + 4, y + 3, { width: w - 8, lineBreak: false });

  const value = (
    text: string,
    x: number,
    y: number,
    w: number,
    opts: { bold?: boolean; size?: number } = {}
  ) => {
    doc
      .font(opts.bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(opts.size ?? 9)
      .fillColor(INK);

    return doc.text(fit(text, w - 8), x + 4, y, {
      width: w - 8,
      lineBreak: false,
    });
  };

  /** Right-aligned cell text, pre-fitted to the column. */
  const right = (
    text: string,
    x: number,
    y: number,
    w: number,
    opts: { bold?: boolean; size?: number } = {}
  ) => {
    doc
      .font(opts.bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(opts.size ?? 8.5)
      .fillColor(INK);

    return doc.text(fit(text, w - 8), x + 4, y, {
      width: w - 8,
      align: "right",
      lineBreak: false,
    });
  };

  /* ---------------- Title ---------------- */

  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(INK)
    .text("Tax Invoice", LEFT, 34, { width: RIGHT - LEFT, align: "center" });

  /* ---------------- Header block ---------------- */

  const HEADER_TOP = 56;
  const SELLER_B = 146;
  const CONSIGNEE_B = 228;
  const BUYER_B = 310;

  box(LEFT, HEADER_TOP, RIGHT - LEFT, BUYER_B - HEADER_TOP);
  line(MID_X, HEADER_TOP, MID_X, BUYER_B);
  line(LEFT, SELLER_B, MID_X, SELLER_B);
  line(LEFT, CONSIGNEE_B, MID_X, CONSIGNEE_B);

  // Seller — brand mark sits in the cell's top-right, rendered defensively so
  // a missing or unreadable logo file can never break invoice generation.
  if (existsSync(LOGO_PATH)) {
    try {
      doc.image(LOGO_PATH, MID_X - 40, HEADER_TOP + 6, { width: 30 });
    } catch {
      // Fall through to a text-only header.
    }
  }

  let y = HEADER_TOP + 6;
  value(COMPANY.name, LEFT, y, 260, { bold: true, size: 10.5 });
  y += 14;
  for (const addressLine of COMPANY.addressLines) {
    value(addressLine, LEFT, y, 300, { size: 8.5 });
    y += 11;
  }
  value(`GSTIN/UIN: ${COMPANY.gstin}`, LEFT, y, 300, { size: 8.5 });
  y += 11;
  value(`State Name : ${COMPANY.stateName}`, LEFT, y, 300, { size: 8.5 });
  y += 11;
  value(`E-Mail : ${COMPANY.email}`, LEFT, y, 300, { size: 8.5 });

  const shipTo = [
    order.shippingLine2
      ? `${order.shippingLine1}, ${order.shippingLine2}`
      : order.shippingLine1,
    `${order.shippingCity}, ${order.shippingState} ${order.shippingPostalCode}`,
    order.shippingCountry,
  ];

  caption("Consignee (Ship to)", LEFT, SELLER_B, 300);
  y = SELLER_B + 15;
  value(order.shippingName, LEFT, y, 300, { bold: true, size: 9.5 });
  y += 13;
  for (const shipLine of shipTo) {
    value(shipLine, LEFT, y, 300, { size: 8.5 });
    y += 11;
  }
  value(`Phone : ${order.shippingPhone}`, LEFT, y, 300, { size: 8.5 });

  // Buyer (Bill to) — the storefront collects a single address per order, so
  // the billing party is the same as the consignee.
  caption("Buyer (Bill to)", LEFT, CONSIGNEE_B, 300);
  y = CONSIGNEE_B + 15;
  value(order.shippingName, LEFT, y, 300, { bold: true, size: 9.5 });
  y += 13;
  for (const shipLine of shipTo) {
    value(shipLine, LEFT, y, 300, { size: 8.5 });
    y += 11;
  }
  value(`E-Mail : ${order.user.email}`, LEFT, y, 300, { size: 8.5 });

  // Right column — three labelled rows, then a tall Payment Terms cell.
  for (const rowY of [100, 144, 188]) {
    line(MID_X, rowY, RIGHT, rowY);
  }
  for (const [top, bottom] of [
    [HEADER_TOP, 100],
    [100, 144],
    [144, 188],
  ]) {
    line(MID_SPLIT, top, MID_SPLIT, bottom);
  }

  const leftCellW = MID_SPLIT - MID_X;
  const rightCellW = RIGHT - MID_SPLIT;

  caption("Invoice No.", MID_X, HEADER_TOP, leftCellW);
  value(order.orderNumber, MID_X, HEADER_TOP + 15, leftCellW, {
    bold: true,
    size: 8.5,
  });
  caption("Dated", MID_SPLIT, HEADER_TOP, rightCellW);
  value(
    order.createdAt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "2-digit",
    }),
    MID_SPLIT,
    HEADER_TOP + 15,
    rightCellW,
    { bold: true }
  );

  caption("Mode/Terms of Payment", MID_X, 100, leftCellW);
  value(
    order.paymentMethod === "ONLINE" ? "Online" : "Pay Later",
    MID_X,
    115,
    leftCellW,
    { bold: true }
  );
  caption("Order Status", MID_SPLIT, 100, rightCellW);
  value(STATUS_LABELS[order.status], MID_SPLIT, 115, rightCellW, { bold: true });

  caption("Dispatched through", MID_X, 144, leftCellW);
  caption("Destination", MID_SPLIT, 144, rightCellW);
  value(order.shippingCity, MID_SPLIT, 159, rightCellW, { bold: true });

  caption("Payment Terms", MID_X, 188, RIGHT - MID_X);
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(INK)
    .text(
      order.paymentMethod === "ONLINE"
        ? "Paid online at the time of order. No balance due."
        : "Payable by bank transfer or on delivery. Bank details are given below.",
      MID_X + 4,
      203,
      { width: RIGHT - MID_X - 8 }
    );

  /* ---------------- Items table ---------------- */

  const drawItemsHeader = (top: number) => {
    line(LEFT, top + ITEMS_HEADER_H, RIGHT, top + ITEMS_HEADER_H);

    doc.font("Helvetica").fontSize(7.5).fillColor(MUTED);
    doc.text("Sr", COL.sl + 3, top + 4, { width: 22, lineBreak: false });
    doc.text("No.", COL.sl + 3, top + 12, { width: 22, lineBreak: false });
    doc.text("Description of Goods", COL.desc + 4, top + 8, {
      width: COL.hsn - COL.desc - 8,
      lineBreak: false,
    });
    doc.text("HSN/SAC", COL.hsn + 4, top + 8, {
      width: COL.qty - COL.hsn - 8,
      lineBreak: false,
    });
    doc.text("Quantity", COL.qty, top + 8, {
      width: COL.rate - COL.qty - 4,
      align: "right",
      lineBreak: false,
    });
    doc.text("Rate", COL.rate, top + 8, {
      width: COL.per - COL.rate - 4,
      align: "right",
      lineBreak: false,
    });
    doc.text("per", COL.per + 4, top + 8, {
      width: COL.disc - COL.per - 8,
      lineBreak: false,
    });
    doc.text("Disc. %", COL.disc, top + 8, {
      width: COL.amount - COL.disc - 4,
      align: "right",
      lineBreak: false,
    });
    doc.text("Amount", COL.amount, top + 8, {
      width: COL.end - COL.amount - 4,
      align: "right",
      lineBreak: false,
    });
  };

  const drawItemsGrid = (top: number, bottom: number) => {
    box(LEFT, top, RIGHT - LEFT, bottom - top);
    for (const x of [
      COL.desc,
      COL.hsn,
      COL.qty,
      COL.rate,
      COL.per,
      COL.disc,
      COL.amount,
    ]) {
      line(x, top, x, bottom);
    }
  };

  drawItemsHeader(ITEMS_TOP);

  const descW = COL.hsn - COL.desc - 8;
  let rowY = ITEMS_TOP + ITEMS_HEADER_H + 6;
  let pageTop = ITEMS_TOP;
  let index = 0;

  // Generous page-filling limit for "does this row still fit" while items
  // are still being listed — not the items table's actual bottom edge, which
  // is only known once every row's been laid out (see below).
  const ITEMS_OVERFLOW_LIMIT = 740;

  for (const item of order.items) {
    const rowH = item.batchNumber ? 32 : 22;

    if (rowY + rowH > ITEMS_OVERFLOW_LIMIT) {
      drawItemsGrid(pageTop, ITEMS_OVERFLOW_LIMIT);
      doc.addPage();
      pageTop = 56;
      drawItemsHeader(pageTop);
      rowY = pageTop + ITEMS_HEADER_H + 6;
    }

    index += 1;

    doc.font("Helvetica-Bold").fontSize(8.5).fillColor(INK);
    doc.text(String(index), COL.sl + 3, rowY, { width: 22, lineBreak: false });
    doc.text(fit(item.productName, descW), COL.desc + 4, rowY, {
      width: descW,
      lineBreak: false,
    });

    doc.font("Helvetica").fontSize(8.5).fillColor(INK);
    doc.text(fit(item.hsnCode ?? "-", COL.qty - COL.hsn - 8), COL.hsn + 4, rowY, {
      width: COL.qty - COL.hsn - 8,
      lineBreak: false,
    });

    right(String(item.quantity), COL.qty, rowY, COL.rate - COL.qty, {
      bold: true,
    });
    right(formatMoney(item.unitPrice), COL.rate, rowY, COL.per - COL.rate);

    doc.font("Helvetica").fontSize(8.5).fillColor(INK);
    doc.text(fit(item.variantLabel, COL.disc - COL.per - 8), COL.per + 4, rowY, {
      width: COL.disc - COL.per - 8,
      lineBreak: false,
    });

    right(formatMoney(item.lineTotal), COL.amount, rowY, COL.end - COL.amount);

    // SKU, and the batch number once staff have recorded it, sit beneath the
    // product name in the description column.
    doc.font("Helvetica").fontSize(7).fillColor(MUTED);
    doc.text(fit(`SKU: ${item.sku}`, descW), COL.desc + 4, rowY + 11, {
      width: descW,
      lineBreak: false,
    });

    if (item.batchNumber) {
      doc.text(fit(`Batch: ${item.batchNumber}`, descW), COL.desc + 4, rowY + 21, {
        width: descW,
        lineBreak: false,
      });
    }

    rowY += rowH;
  }

  // The items box hugs its actual content instead of always reaching down to
  // a fixed bottom edge — a 1-item order used to leave a few hundred points
  // of dead empty space above the total, which read as broken rather than
  // just short. Two blank rows of padding below the last item keep a small
  // order from looking abruptly cramped either.
  const contentBottom = rowY + 2 * 22 + 6;
  let itemsBottom = contentBottom;

  if (itemsBottom + FOOTER_STACK_H > PAGE_BOTTOM) {
    // Everything below the items table (Total, words, GST summary,
    // signature...) no longer fits under it on this page — close the items
    // box off where it naturally ended and start that whole stack fresh on
    // a new page rather than cramming or overlapping it into what's left.
    drawItemsGrid(pageTop, itemsBottom);
    doc.addPage();
    itemsBottom = 56;
  } else {
    drawItemsGrid(pageTop, itemsBottom);
  }

  const TOTAL_B = itemsBottom + 22;
  const WORDS_B = TOTAL_B + 32;
  const GST_B = WORDS_B + GST_H;
  const TAXWORDS_B = GST_B + 24;
  const BANK_B = TAXWORDS_B + 88;
  const SIGN_B = BANK_B + 44;
  const ITEMS_BOTTOM = itemsBottom;

  /* ---------------- Total ---------------- */

  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

  box(LEFT, ITEMS_BOTTOM, RIGHT - LEFT, TOTAL_B - ITEMS_BOTTOM);
  line(COL.qty, ITEMS_BOTTOM, COL.qty, TOTAL_B);
  line(COL.amount, ITEMS_BOTTOM, COL.amount, TOTAL_B);

  right("Total", COL.hsn, ITEMS_BOTTOM + 6, COL.qty - COL.hsn, {
    bold: true,
    size: 9,
  });
  right(String(totalQty), COL.qty, ITEMS_BOTTOM + 6, COL.rate - COL.qty, {
    bold: true,
    size: 9,
  });
  right(
    `Rs. ${formatMoney(order.total)}`,
    COL.amount,
    ITEMS_BOTTOM + 6,
    COL.end - COL.amount,
    { bold: true, size: 9 }
  );

  /* ---------------- Amount in words ---------------- */

  box(LEFT, TOTAL_B, RIGHT - LEFT, WORDS_B - TOTAL_B);
  caption("Amount Chargeable (in words)", LEFT, TOTAL_B, 300);
  value(
    amountInWords(Number(order.total.toString())),
    LEFT,
    TOTAL_B + 14,
    380,
    { bold: true, size: 9.5 }
  );
  doc
    .font("Helvetica-Oblique")
    .fontSize(7.5)
    .fillColor(MUTED)
    .text("E. & O.E", RIGHT - 84, TOTAL_B + 16, { width: 80, align: "right" });

  /* ---------------- GST summary ---------------- */

  const gstCols = intraState
    ? [
        { label: "HSN/SAC", x: LEFT, w: 90, align: "left" as const },
        { label: "Taxable Value", x: 130, w: 85, align: "right" as const },
        { label: "CGST Rate", x: 215, w: 50, align: "right" as const },
        { label: "CGST Amount", x: 265, w: 65, align: "right" as const },
        { label: "SGST Rate", x: 330, w: 50, align: "right" as const },
        { label: "SGST Amount", x: 380, w: 65, align: "right" as const },
        { label: "Total Tax", x: 445, w: 110, align: "right" as const },
      ]
    : [
        { label: "HSN/SAC", x: LEFT, w: 120, align: "left" as const },
        { label: "Taxable Value", x: 160, w: 120, align: "right" as const },
        { label: "IGST Rate", x: 280, w: 60, align: "right" as const },
        { label: "IGST Amount", x: 340, w: 105, align: "right" as const },
        { label: "Total Tax", x: 445, w: 110, align: "right" as const },
      ];

  const ratePct = `${(GST_RATE * (intraState ? 50 : 100)).toFixed(0)}%`;

  box(LEFT, WORDS_B, RIGHT - LEFT, GST_B - WORDS_B);
  line(LEFT, WORDS_B + 16, RIGHT, WORDS_B + 16);
  for (const col of gstCols.slice(1)) {
    line(col.x, WORDS_B, col.x, GST_B);
  }

  doc.font("Helvetica").fontSize(7).fillColor(MUTED);
  for (const col of gstCols) {
    doc.text(col.label, col.x + 4, WORDS_B + 5, {
      width: col.w - 8,
      align: col.align,
      lineBreak: false,
    });
  }

  const cell = (
    text: string,
    col: (typeof gstCols)[number],
    cellY: number,
    bold = false
  ) => {
    doc
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(7.5)
      .fillColor(INK)
      .text(text, col.x + 4, cellY, {
        width: col.w - 8,
        align: col.align,
        lineBreak: false,
      });
  };

  let gstY = WORDS_B + 21;
  const totals = { taxable: 0, tax1: 0, tax2: 0, totalTax: 0 };

  for (const row of gstRows) {
    totals.taxable += row.taxable;
    totals.tax1 += row.tax1;
    totals.tax2 += row.tax2;
    totals.totalTax += row.totalTax;

    const cells = intraState
      ? [
          row.hsn,
          formatMoney(row.taxable),
          ratePct,
          formatMoney(row.tax1),
          ratePct,
          formatMoney(row.tax2),
          formatMoney(row.totalTax),
        ]
      : [
          row.hsn,
          formatMoney(row.taxable),
          ratePct,
          formatMoney(row.tax1),
          formatMoney(row.totalTax),
        ];

    cells.forEach((text, i) => cell(text, gstCols[i], gstY));
    gstY += 13;
  }

  line(LEFT, gstY - 2, RIGHT, gstY - 2);

  const totalCells = intraState
    ? [
        "Total",
        formatMoney(round2(totals.taxable)),
        "",
        formatMoney(round2(totals.tax1)),
        "",
        formatMoney(round2(totals.tax2)),
        formatMoney(round2(totals.totalTax)),
      ]
    : [
        "Total",
        formatMoney(round2(totals.taxable)),
        "",
        formatMoney(round2(totals.tax1)),
        formatMoney(round2(totals.totalTax)),
      ];

  totalCells.forEach((text, i) => {
    if (text) cell(text, gstCols[i], gstY + 1, true);
  });

  /* ---------------- Tax amount in words ---------------- */

  box(LEFT, GST_B, RIGHT - LEFT, TAXWORDS_B - GST_B);
  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(MUTED)
    .text("Tax Amount (in words) :", LEFT + 4, GST_B + 8, {
      width: 100,
      lineBreak: false,
    });
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(INK)
    .text(amountInWords(round2(totals.totalTax)), LEFT + 108, GST_B + 7, {
      width: RIGHT - LEFT - 116,
      lineBreak: false,
    });

  /* ---------------- Bank details + declaration ---------------- */

  box(LEFT, TAXWORDS_B, RIGHT - LEFT, BANK_B - TAXWORDS_B);
  line(300, TAXWORDS_B, 300, BANK_B);

  caption("Declaration", LEFT, TAXWORDS_B, 260);
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(INK)
    .text(
      "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.",
      LEFT + 4,
      TAXWORDS_B + 15,
      { width: 250 }
    );

  caption("Company's Bank Details", 300, TAXWORDS_B, 255);
  y = TAXWORDS_B + 15;
  const bankRows: [string, string][] = [
    ["A/c Holder's Name", COMPANY.bank.holder],
    ["Bank Name", COMPANY.bank.name],
    ["A/c No.", COMPANY.bank.accountNo],
    ["Branch & IFS Code", COMPANY.bank.branchIfsc],
  ];
  for (const [bankLabel, bankValue] of bankRows) {
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(`${bankLabel} :`, 304, y, { width: 82, lineBreak: false });
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor(INK)
      .text(bankValue, 390, y, { width: 160, lineBreak: false });
    y += 12;
  }

  /* ---------------- Signature ---------------- */

  box(300, BANK_B, RIGHT - 300, SIGN_B - BANK_B);

  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(INK)
    .text(`for ${COMPANY.name}`, 304, BANK_B + 6, {
      width: 247,
      align: "right",
      lineBreak: false,
    });
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text("Authorised Signatory", 304, SIGN_B - 14, {
      width: 247,
      align: "right",
      lineBreak: false,
    });

  /* ---------------- Footer ---------------- */

  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(MUTED)
    .text("This is a Computer Generated Invoice", LEFT, SIGN_B + 10, {
      width: RIGHT - LEFT,
      align: "center",
    });

  return doc;
};
