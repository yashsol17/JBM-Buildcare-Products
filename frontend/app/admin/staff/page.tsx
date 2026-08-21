import StaffManager from "@/features/staff/components/StaffManager";
import BackButton from "@/components/ui/back-button";

export default function AdminStaffPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
      <StaffManager />
    </main>
  );
}
