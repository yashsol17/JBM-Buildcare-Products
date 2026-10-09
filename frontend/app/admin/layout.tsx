import StaffTopBar from "@/features/staff/components/StaffTopBar";
import RoleGuard from "@/features/auth/components/RoleGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard role="ADMIN">
      <div className="min-h-screen bg-ink-100">
        <StaffTopBar dashboardHref="/admin" />
        {children}
      </div>
    </RoleGuard>
  );
}
