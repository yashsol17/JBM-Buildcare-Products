import { loginSchema } from "./auth.validation";
import { login } from "./auth.service";
import { Request, Response } from "express";

import { registerSchema } from "./auth.validation";
import { registerUser } from "./auth.service";

export const register = async (
  req: Request,
  res: Response
) => {
  const validatedData = registerSchema.parse(req.body);

  const result = await registerUser(validatedData);

  return res.status(200).json(result);
};
export const loginUser = async (
  req: Request,
  res: Response
) => {
  const validatedData = loginSchema.parse(req.body);

  const result = await login(validatedData);

  return res.status(200).json(result);
};