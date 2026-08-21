const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const underThousand = (n: number): string => {
  if (n === 0) return "";

  const parts: string[] = [];

  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
  }

  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)]!);
    n %= 10;
  }

  if (n > 0) parts.push(ONES[n]!);

  return parts.join(" ");
};

/**
 * Indian numbering system (lakh/crore), matching how the reference invoices
 * read — e.g. 63000 becomes "INR Sixty Three Thousand Only".
 */
export const amountInWords = (amount: number): string => {
  const rupees = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - rupees) * 100);

  const groups: string[] = [];

  const crore = Math.floor(rupees / 10000000);
  const lakh = Math.floor((rupees % 10000000) / 100000);
  const thousand = Math.floor((rupees % 100000) / 1000);
  const rest = rupees % 1000;

  if (crore) groups.push(`${underThousand(crore)} Crore`);
  if (lakh) groups.push(`${underThousand(lakh)} Lakh`);
  if (thousand) groups.push(`${underThousand(thousand)} Thousand`);
  if (rest) groups.push(underThousand(rest));

  const rupeeWords = groups.length > 0 ? groups.join(" ") : "Zero";

  if (paise > 0) {
    return `INR ${rupeeWords} and ${underThousand(paise)} paise Only`;
  }

  return `INR ${rupeeWords} Only`;
};
