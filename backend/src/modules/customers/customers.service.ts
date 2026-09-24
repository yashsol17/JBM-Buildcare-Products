import { randomUUID } from "node:crypto";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { deleteRawFile, uploadRawFile } from "../../shared/cloudinary/cloudinary.client.js";
import { createNotification, getStaffBasePath } from "../notifications/notifications.service.js";
import { getCustomerProfile } from "../crm/crm.service.js";

import {
  AddPreferredProductInput,
  CreateComplaintInput,
  CreateNoteInput,
  UpdateBusinessProfileInput,
  UpdateComplaintInput,
} from "./customers.validation.js";

interface Actor {
  id: string;
  name: string;
}

const getCustomerOr404 = async (id: string) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "USER") {
    throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
  }
  return user;
};

/* ===========================================================
   BUSINESS PROFILE
=========================================================== */

export const updateBusinessProfile = async (id: string, data: UpdateBusinessProfileInput) => {
  await getCustomerOr404(id);

  if (data.assignedManagerId) {
    const manager = await prisma.user.findUnique({
      where: { id: data.assignedManagerId },
      select: { id: true, role: true, isActive: true },
    });
    if (!manager || manager.role === "USER" || !manager.isActive) {
      throw new AppError(
        "Choose an active Admin or Manager to assign this account to",
        400,
        "INVALID_MANAGER"
      );
    }
  }

  const before = await prisma.user.findUnique({
    where: { id },
    select: { assignedManagerId: true },
  });

  const updated = await prisma.user.update({
    where: { id },
    data: {
      companyName: data.companyName,
      gstin: data.gstin,
      businessType: data.businessType,
      paymentTerms: data.paymentTerms,
      assignedManagerId: data.assignedManagerId,
    },
    select: {
      id: true,
      companyName: true,
      gstin: true,
      businessType: true,
      paymentTerms: true,
      assignedManagerId: true,
      assignedManager: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  if (
    data.assignedManagerId &&
    data.assignedManagerId !== before?.assignedManagerId
  ) {
    try {
      const base = await getStaffBasePath(data.assignedManagerId);
      await createNotification({
        userId: data.assignedManagerId,
        type: "CUSTOMER_ASSIGNED",
        title: "A customer account was assigned to you",
        message: `You are now the account manager for ${updated.companyName ?? "a customer"}.`,
        link: `${base}/crm/customers/${id}`,
      });
    } catch (err) {
      console.error("Failed to create customer-assigned notification:", err);
    }
  }

  return updated;
};

/* ===========================================================
   360° VIEW
=========================================================== */

export const getCustomer360 = async (id: string) => {
  const profile = await getCustomerProfile(id); // 404s on its own if not a customer

  const [user, preferredProducts, documents, notes, complaints] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id },
      select: {
        companyName: true,
        gstin: true,
        businessType: true,
        paymentTerms: true,
        assignedManagerId: true,
        assignedManager: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    prisma.customerPreferredProduct.findMany({
      where: { customerId: id },
      include: { product: { select: { id: true, name: true, slug: true, status: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customerDocument.findMany({
      where: { customerId: id },
      include: { uploadedBy: { select: { id: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customerNote.findMany({
      where: { customerId: id },
      include: { author: { select: { id: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.complaint.findMany({
      where: { customerId: id },
      include: {
        order: { select: { id: true, orderNumber: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    ...profile,
    ...user,
    preferredProducts: preferredProducts.map((p) => p.product),
    documents,
    notes,
    complaints,
  };
};

/* ===========================================================
   PREFERRED PRODUCTS
=========================================================== */

export const addPreferredProduct = async (id: string, data: AddPreferredProductInput) => {
  await getCustomerOr404(id);

  const product = await prisma.product.findUnique({
    where: { id: data.productId },
    select: { id: true },
  });
  if (!product) throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");

  try {
    await prisma.customerPreferredProduct.create({
      data: { customerId: id, productId: data.productId },
    });
  } catch {
    // Unique constraint — already preferred. Not an error worth surfacing.
  }

  return prisma.customerPreferredProduct.findMany({
    where: { customerId: id },
    include: { product: { select: { id: true, name: true, slug: true, status: true } } },
    orderBy: { createdAt: "desc" },
  });
};

export const removePreferredProduct = async (id: string, productId: string) => {
  await prisma.customerPreferredProduct.deleteMany({
    where: { customerId: id, productId },
  });
  return { success: true, message: "Removed from preferred products" };
};

/* ===========================================================
   DOCUMENTS
=========================================================== */

const DOCUMENT_MAGIC_BYTES: Record<string, Buffer> = {
  "application/pdf": Buffer.from("%PDF-"),
};

export const addDocument = async (
  id: string,
  file: Express.Multer.File,
  label: string,
  uploaderId: string
) => {
  await getCustomerOr404(id);

  const expectedMagic = DOCUMENT_MAGIC_BYTES[file.mimetype];
  if (expectedMagic && !file.buffer.subarray(0, expectedMagic.length).equals(expectedMagic)) {
    throw new AppError("That file doesn't look like a valid PDF", 400, "INVALID_FILE_TYPE");
  }

  const { url, publicId } = await uploadRawFile(
    file.buffer,
    "jbm-buildcare/customer-documents",
    `${id}-${randomUUID()}`
  );

  return prisma.customerDocument.create({
    data: {
      customerId: id,
      label,
      url,
      publicId,
      fileType: file.mimetype,
      uploadedById: uploaderId,
    },
    include: { uploadedBy: { select: { id: true, firstName: true, lastName: true } } },
  });
};

export const removeDocument = async (customerId: string, documentId: string) => {
  const doc = await prisma.customerDocument.findUnique({ where: { id: documentId } });
  if (!doc || doc.customerId !== customerId) {
    throw new AppError("Document not found", 404, "DOCUMENT_NOT_FOUND");
  }

  await deleteRawFile(doc.publicId);
  await prisma.customerDocument.delete({ where: { id: documentId } });

  return { success: true, message: "Document deleted" };
};

/* ===========================================================
   NOTES (communication history)
=========================================================== */

export const addNote = async (id: string, data: CreateNoteInput, actor: Actor) => {
  await getCustomerOr404(id);

  return prisma.customerNote.create({
    data: { customerId: id, authorId: actor.id, note: data.note },
    include: { author: { select: { id: true, firstName: true, lastName: true } } },
  });
};

export const removeNote = async (customerId: string, noteId: string, actor: { id: string; role: string }) => {
  const note = await prisma.customerNote.findUnique({ where: { id: noteId } });
  if (!note || note.customerId !== customerId) {
    throw new AppError("Note not found", 404, "NOTE_NOT_FOUND");
  }
  // Anyone with CRM access can read every note, but only its author (or an
  // Admin cleaning up) can remove one — it's a personal log entry, not a
  // shared editable document.
  if (note.authorId !== actor.id && actor.role !== "ADMIN") {
    throw new AppError("You can only delete your own notes", 403, "NOT_YOUR_NOTE");
  }

  await prisma.customerNote.delete({ where: { id: noteId } });
  return { success: true, message: "Note deleted" };
};

/* ===========================================================
   COMPLAINTS
=========================================================== */

export const createComplaint = async (id: string, data: CreateComplaintInput, actor: Actor) => {
  await getCustomerOr404(id);

  if (data.orderId) {
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      select: { userId: true },
    });
    if (!order || order.userId !== id) {
      throw new AppError("That order doesn't belong to this customer", 400, "ORDER_MISMATCH");
    }
  }

  return prisma.complaint.create({
    data: {
      customerId: id,
      orderId: data.orderId,
      subject: data.subject,
      description: data.description,
      createdById: actor.id,
    },
    include: {
      order: { select: { id: true, orderNumber: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });
};

export const updateComplaint = async (complaintId: string, data: UpdateComplaintInput) => {
  const existing = await prisma.complaint.findUnique({ where: { id: complaintId } });
  if (!existing) throw new AppError("Complaint not found", 404, "COMPLAINT_NOT_FOUND");

  const resolvedNow =
    (data.status === "RESOLVED" || data.status === "CLOSED") && !existing.resolvedAt;

  return prisma.complaint.update({
    where: { id: complaintId },
    data: {
      status: data.status,
      resolution: data.resolution,
      ...(resolvedNow ? { resolvedAt: new Date() } : {}),
    },
    include: {
      order: { select: { id: true, orderNumber: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });
};
