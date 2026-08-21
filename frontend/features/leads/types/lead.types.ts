export type LeadSource =
  | "WHATSAPP"
  | "PHONE_CALL"
  | "WALK_IN"
  | "REFERRAL"
  | "CONTACT_FORM"
  | "WEBSITE"
  | "OTHER";

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "LOST";

export interface LeadPerson {
  id: string;
  firstName: string;
  lastName: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  companyName: string | null;
  source: LeadSource;
  notes: string | null;
  status: LeadStatus;
  lostReason: string | null;
  assignedToId: string | null;
  assignedTo: LeadPerson | null;
  convertedUserId: string | null;
  convertedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { tasks: number };
}

export interface LeadDetail extends Lead {
  createdBy: LeadPerson | null;
  convertedUser: { id: string; firstName: string; lastName: string; email: string } | null;
  tasks: {
    id: string;
    title: string;
    dueDate: string;
    status: "PENDING" | "DONE";
  }[];
}

export interface PossibleDuplicate {
  type: "lead" | "customer";
  id: string;
  label: string;
}
