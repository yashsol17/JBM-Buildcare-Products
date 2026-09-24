import { api } from "@/lib/api";
import {
  BusinessProfileInput,
  Complaint,
  ComplaintStatus,
  Customer360,
  CustomerDocument,
  CustomerNote,
  PreferredProduct,
} from "../types/customer.types";

export const getCustomer360 = (id: string) =>
  api.get<{ success: boolean; data: { customer: Customer360 } }>(`/customers/${id}/360`);

export const updateBusinessProfile = (id: string, data: BusinessProfileInput) =>
  api.patch<{ success: boolean; data: { customer: Customer360 } }>(
    `/customers/${id}/profile`,
    data
  );

export const addPreferredProduct = (id: string, productId: string) =>
  api.post<{ success: boolean; data: { preferredProducts: PreferredProduct[] } }>(
    `/customers/${id}/preferred-products`,
    { productId }
  );

export const removePreferredProduct = (id: string, productId: string) =>
  api.del<{ success: boolean; message: string }>(
    `/customers/${id}/preferred-products/${productId}`
  );

export const addCustomerDocument = (id: string, file: File, label: string) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("label", label);
  return api.upload<{ success: boolean; data: { document: CustomerDocument } }>(
    `/customers/${id}/documents`,
    formData
  );
};

export const removeCustomerDocument = (id: string, documentId: string) =>
  api.del<{ success: boolean; message: string }>(`/customers/${id}/documents/${documentId}`);

export const addCustomerNote = (id: string, note: string) =>
  api.post<{ success: boolean; data: { note: CustomerNote } }>(`/customers/${id}/notes`, {
    note,
  });

export const removeCustomerNote = (id: string, noteId: string) =>
  api.del<{ success: boolean; message: string }>(`/customers/${id}/notes/${noteId}`);

export const createComplaint = (id: string, subject: string, description: string, orderId?: string) =>
  api.post<{ success: boolean; data: { complaint: Complaint } }>(`/customers/${id}/complaints`, {
    subject,
    description,
    orderId,
  });

export const updateComplaint = (complaintId: string, status: ComplaintStatus, resolution?: string) =>
  api.patch<{ success: boolean; data: { complaint: Complaint } }>(
    `/customers/complaints/${complaintId}`,
    { status, resolution }
  );
