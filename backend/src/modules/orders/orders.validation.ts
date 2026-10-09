import { z } from "zod";

import {
  freeTextSchema,
  personNameSchema,
  phoneSchema,
  postalCodeSchema,
} from "../../shared/validation/patterns.js";

const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

const inlineAddressSchema = z.object({
  label: freeTextSchema(50).optional(),
  fullName: personNameSchema,
  phone: phoneSchema,
  line1: freeTextSchema(200, 3),
  line2: freeTextSchema(200).optional(),
  city: freeTextSchema(100, 2),
  state: freeTextSchema(100, 2),
  postalCode: postalCodeSchema,
  country: freeTextSchema(100).optional().default("India"),
  saveAddress: z.boolean().optional(),
  /** Set only by the map picker. */
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const checkoutSchema = z
  .object({
    addressId: z.string().uuid().optional(),
    newAddress: inlineAddressSchema.optional(),
    notes: freeTextSchema(1000).optional(),
  })
  .refine((data) => data.addressId || data.newAddress, {
    message: "Provide an existing address or a new one",
    path: ["addressId"],
  });

export const listOrdersQuerySchema = z.object({
  status: orderStatusSchema.optional(),
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export const updateOrderShippingSchema = z.object({
  shippingName: personNameSchema.optional(),
  shippingPhone: phoneSchema.optional(),
  shippingLine1: freeTextSchema(200, 3).optional(),
  shippingLine2: freeTextSchema(200).nullable().optional(),
  shippingCity: freeTextSchema(100, 2).optional(),
  shippingState: freeTextSchema(100, 2).optional(),
  shippingPostalCode: postalCodeSchema.optional(),
  shippingCountry: freeTextSchema(100).optional(),
  notes: freeTextSchema(1000).nullable().optional(),
});

// Batch numbers are alphanumeric production codes (e.g. "250726"), not
// free text — same shape a SKU would take.
const batchNumberSchema = freeTextSchema(50).regex(
  /^[A-Za-z0-9/-]+$/,
  "Only letters, numbers, hyphens and slashes are allowed"
);

export const updateOrderItemBatchesSchema = z.object({
  items: z
    .array(
      z.object({
        itemId: z.string().uuid(),
        batchNumber: z.union([batchNumberSchema, z.literal("")]).nullable(),
      })
    )
    .min(1),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdateOrderShippingInput = z.infer<typeof updateOrderShippingSchema>;
export type UpdateOrderItemBatchesInput = z.infer<typeof updateOrderItemBatchesSchema>;
