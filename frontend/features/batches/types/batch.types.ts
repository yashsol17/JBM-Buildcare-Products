export interface ProductBatch {
  id: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  // Only present on the creation response — the public scan endpoint omits
  // who created the record.
  createdByName?: string;
  createdAt?: string;
}
