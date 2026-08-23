import QuoteManager from "@/features/quotes/components/QuoteManager";
import PermissionGate from "@/features/auth/components/PermissionGate";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function ManagerQuotesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/manager" />
      <PermissionGate permission="MANAGE_ORDERS" dashboardHref="/manager">
        <QuoteManager />
      </PermissionGate>
    </main>
  );
}
