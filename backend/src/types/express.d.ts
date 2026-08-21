import { Permission, Role } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
        /** Raw per-account grants; use can() rather than reading this directly. */
        permissions: Permission[];
        /** Display name, snapshotted into audit records like stock movements. */
        name: string;
      };
      rawBody?: Buffer;
    }
  }
}

export {};
