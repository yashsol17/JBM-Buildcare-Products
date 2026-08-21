import { z } from "zod";

import {
  emailSchema,
  freeTextSchema,
  optionalPhoneSchema,
  personNameSchema,
} from "../../shared/validation/patterns.js";

export const contactFormSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  phone: optionalPhoneSchema,
  subject: freeTextSchema(200, 3),
  message: freeTextSchema(3000, 10),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
