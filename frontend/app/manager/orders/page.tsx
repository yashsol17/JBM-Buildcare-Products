import OrderManager from "@/features/orders/components/OrderManager";
import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";

export default function ManagerOrdersPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager" label="Back to Dashboard" className="mb-4" />
      <PermissionGate permission="MANAGE_ORDERS" dashboardHref="/manager">
        <OrderManager />
      </PermissionGate>
    </main>
  );
}
