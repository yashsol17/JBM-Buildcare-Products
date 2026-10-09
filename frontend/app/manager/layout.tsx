import StaffTopBar from "@/features/staff/components/StaffTopBar";
import RoleGuard from "@/features/auth/components/RoleGuard";

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard role="MANAGER">
      <div className="min-h-screen bg-ink-100">
        <StaffTopBar dashboardHref="/manager" />
        {children}
      </div>
    </RoleGuard>
  );
}
