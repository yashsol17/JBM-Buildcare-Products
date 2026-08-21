import { z } from "zod";

import {
  freeTextSchema,
  personNameSchema,
  phoneSchema,
  postalCodeSchema,
} from "../../shared/validation/patterns.js";

export const createAddressSchema = z.object({
  label: freeTextSchema(50).optional(),
  fullName: personNameSchema,
  phone: phoneSchema,
  line1: freeTextSchema(200, 3),
  line2: freeTextSchema(200).optional(),
  city: freeTextSchema(100, 2),
  state: freeTextSchema(100, 2),
  postalCode: postalCodeSchema,
  country: freeTextSchema(100).optional().default("India"),
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = createAddressSchema.partial();

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
