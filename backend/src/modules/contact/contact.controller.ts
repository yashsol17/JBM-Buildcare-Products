import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { contactFormSchema } from "./contact.validation.js";
import * as contactService from "./contact.service.js";

export const submitContact = asyncHandler(
  async (req: Request, res: Response) => {
    const data = contactFormSchema.parse(req.body);
    await contactService.submitContactForm(data);
    return res.status(200).json({
      success: true,
      message: "Thanks for reaching out — we'll get back to you soon.",
    });
  }
);
