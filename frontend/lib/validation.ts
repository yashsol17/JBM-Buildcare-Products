/**
 * Client-side mirrors of the backend's validation rules (see
 * backend/src/shared/validation/patterns.ts). These exist for immediate
 * user feedback only — the backend re-validates everything independently
 * and is the actual enforcement layer, since client-side checks can always
 * be bypassed by calling the API directly.
 */

export const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{0,99}$/u;
export const NAME_ERROR = "Only letters, spaces, hyphens and apostrophes are allowed";

export const PHONE_PATTERN = /^[0-9]{10}$/;
export const PHONE_ERROR = "Enter a 10-digit mobile number";

export const POSTAL_CODE_PATTERN = /^[0-9]{6}$/;
export const POSTAL_CODE_ERROR = "Enter a 6-digit postal code";

export const isValidName = (value: string) => NAME_PATTERN.test(value.trim());
export const isValidPhone = (value: string) => PHONE_PATTERN.test(value.trim());

// Applies only where a *new* password is being set (register, reset) — not
// login, where an existing password predating this rule must still work.
export const PASSWORD_LETTER_ERROR = "Password must include at least one letter";
export const PASSWORD_NUMBER_ERROR = "Password must include at least one number";
