import { Suspense } from "react";

import OrderManager from "@/features/orders/components/OrderManager";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminOrdersPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <Suspense>
        <OrderManager />
      </Suspense>
    </main>
  );
}
