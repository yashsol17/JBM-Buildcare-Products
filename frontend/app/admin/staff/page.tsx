import StaffManager from "@/features/staff/components/StaffManager";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminStaffPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <StaffManager />
    </main>
  );
}
