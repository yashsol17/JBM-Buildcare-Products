/// Seller details printed on every invoice. Static because there is exactly
/// one selling entity — kept here rather than inline so the invoice layout
/// stays about layout.
export const COMPANY = {
  name: "JBM BUILDCARE PRODUCTS",
  addressLines: ["Sr No-20, Kiwale Gaon, Dehuroad"],
  gstin: "27EHDPM8440L1ZV",
  stateName: "Maharashtra",
  stateCode: "27",
  email: "JBMBUILDCAREPRODUCT@GMAIL.COM",
  bank: {
    accountHolder: "JBM BUILDCARE PRODUCTS",
    name: "IDFC FIRST BANK (INDIA)",
    accountNumber: "70000636363",
    branchAndIfsc: "NIGDI & IDFB0041371",
  },
} as const;
