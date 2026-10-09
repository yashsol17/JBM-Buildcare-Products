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
  /** Set only by the map picker; -90..90 / -180..180 reject anything that
   *  isn't a real coordinate pair, not just "any number". */
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const updateAddressSchema = createAddressSchema.partial();

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
