import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";

// Excel/Sheets treats a cell starting with =, +, -, @, tab or CR as a formula
// — a value containing one of these (e.g. a product name) would execute when
// the exported file is later opened, not just display as text. Prefixing
// with a single quote forces spreadsheet apps to render it as plain text
// while leaving the value itself unchanged for every other consumer.
const FORMULA_TRIGGER_CHARS = new Set(["=", "+", "-", "@", "\t", "\r"]);

const sanitizeCsvCell = (value: string | number): string | number => {
  if (typeof value !== "string" || value.length === 0) return value;
  return FORMULA_TRIGGER_CHARS.has(value[0]!) ? `'${value}` : value;
};

export const toCsv = (rows: Record<string, string | number>[]): string => {
  const safeRows = rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [key, sanitizeCsvCell(value)])
    )
  );
  return stringify(safeRows, { header: true });
};

export const parseCsv = (buffer: Buffer): Record<string, string>[] => {
  return parse(buffer, {
    columns: (header: string[]) => header.map((h) => h.trim().toLowerCase()),
    skip_empty_lines: true,
    trim: true,
  });
};
