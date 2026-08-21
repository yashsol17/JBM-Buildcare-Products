import crypto from "crypto";

export const sha256Hex = (input: string): string => {
  return crypto.createHash("sha256").update(input).digest("hex");
};

export const secureCompareHex = (a: string, b: string): boolean => {
  const bufferA = Buffer.from(a, "hex");
  const bufferB = Buffer.from(b, "hex");

  if (bufferA.length !== bufferB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufferA, bufferB);
};

export const generateRandomToken = (bytes = 32): string => {
  return crypto.randomBytes(bytes).toString("hex");
};
