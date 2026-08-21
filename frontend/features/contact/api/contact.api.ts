import { api } from "@/lib/api";

export interface ContactFormInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export const submitContact = (data: ContactFormInput) =>
  api.post<{ success: boolean; message: string }>("/contact", data);
