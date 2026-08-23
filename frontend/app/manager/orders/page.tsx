import { Suspense } from "react";

import OrderManager from "@/features/orders/components/OrderManager";
import PermissionGate from "@/features/auth/components/PermissionGate";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function ManagerOrdersPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/manager" />
      <PermissionGate permission="MANAGE_ORDERS" dashboardHref="/manager">
        <Suspense>
        <OrderManager />
      </Suspense>
      </PermissionGate>
    </main>
  );
}
