import { z } from "zod";

export const createBatchSchema = z
  .object({
    batchNumber: z.string().trim().min(1, "Batch number is required").max(50),
    manufacturingDate: z.coerce.date(),
    expiryDate: z.coerce.date(),
  })
  .refine((data) => data.expiryDate > data.manufacturingDate, {
    message: "Expiry date must be after the manufacturing date",
    path: ["expiryDate"],
  });

export type CreateBatchInput = z.infer<typeof createBatchSchema>;
