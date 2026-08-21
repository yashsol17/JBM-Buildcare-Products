import crypto from "crypto";

import { OTP_LENGTH } from "../constants/auth.constants.js";
import { sha256Hex, secureCompareHex } from "./crypto.js";

export const generateOtp = (): string => {
  const max = 10 ** OTP_LENGTH;
  const code = crypto.randomInt(0, max);
  return code.toString().padStart(OTP_LENGTH, "0");
};

export const hashOtp = (code: string): string => sha256Hex(code);

export const verifyOtp = (code: string, codeHash: string): boolean => {
  return secureCompareHex(hashOtp(code), codeHash);
};
