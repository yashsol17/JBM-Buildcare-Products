import StaffTopBar from "@/features/staff/components/StaffTopBar";
import RoleGuard from "@/features/auth/components/RoleGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard role="ADMIN">
      <div className="min-h-screen bg-[#B4B4B6] dark:bg-ink-50">
        <StaffTopBar dashboardHref="/admin" />
        {children}
      </div>
    </RoleGuard>
  );
}
