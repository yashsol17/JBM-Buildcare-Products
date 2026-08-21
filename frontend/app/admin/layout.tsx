import StaffTopBar from "@/features/staff/components/StaffTopBar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <StaffTopBar dashboardHref="/admin" />
      {children}
    </div>
  );
}
