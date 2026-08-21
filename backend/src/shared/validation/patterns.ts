import { z } from "zod";

/**
 * Shared input-validation building blocks. Centralized so a tightening
 * decision (e.g. phone format) is made once and applied everywhere, instead
 * of drifting across modules that each hand-rolled their own `z.string()`
 * checks — the exact class of bug already found once in this codebase
 * (users.validation.ts's permission list silently going stale).
 *
 * SQL injection itself isn't a concern here — every query goes through
 * Prisma, which parameterizes values regardless of what these schemas allow
 * through. This layer is about rejecting malformed/hostile input before it
 * ever reaches business logic: control characters, script tags, and
 * SQL-syntax-shaped strings (`; DROP TABLE`, `' OR 1=1 --`) have no
 * legitimate reason to appear in a person's name or a phone number, so they
 * simply aren't valid input for those fields.
 */

// Unicode-aware — allows names in any script (not just ASCII), while still
// rejecting digits, angle brackets, quotes, semicolons and other
// SQL/script-syntax characters that have no place in a person's name.
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{0,99}$/u;

export const personNameSchema = z
  .string()
  .trim()
  .min(2, "Must be at least 2 characters")
  .max(100, "Must be under 100 characters")
  .regex(NAME_PATTERN, "Only letters, spaces, hyphens and apostrophes are allowed");

// Indian mobile numbers: exactly 10 digits, no country code, spaces or
// punctuation — matches the client-side input mask.
const PHONE_PATTERN = /^[0-9]{10}$/;

export const phoneSchema = z
  .string()
  .trim()
  .regex(PHONE_PATTERN, "Enter a 10-digit mobile number");

export const optionalPhoneSchema = z
  .union([phoneSchema, z.literal("")])
  .optional()
  .transform((v) => (v === "" ? undefined : v));

// z.email() already validates structure; RFC 5321 caps a full address at
// 254 characters, so anything past that is either bogus or an abuse attempt.
export const emailSchema = z.email("Enter a valid email address").trim().toLowerCase().max(254);

// India uses a fixed 6-digit PIN code system.
const POSTAL_CODE_PATTERN = /^[0-9]{6}$/;

export const postalCodeSchema = z
  .string()
  .trim()
  .regex(POSTAL_CODE_PATTERN, "Enter a 6-digit postal code");

/** Free text (messages, notes, comments) — no character restriction since
 * punctuation and line breaks are legitimate, but always length-capped. */
export const freeTextSchema = (maxLength: number, minLength = 0) =>
  minLength > 0
    ? z.string().trim().min(minLength).max(maxLength)
    : z.string().trim().max(maxLength);

// At least one letter and one number — enough to rule out purely-numeric or
// purely-alphabetic passwords (the two most common weak patterns) without
// demanding a special character, which mostly just pushes people toward
// "Password1!" and a sticky note.
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(32, "Password cannot exceed 32 characters")
  .regex(/[a-zA-Z]/, "Password must include at least one letter")
  .regex(/[0-9]/, "Password must include at least one number");
