import StaffTopBar from "@/features/staff/components/StaffTopBar";

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <StaffTopBar dashboardHref="/manager" />
      {children}
    </div>
  );
}
