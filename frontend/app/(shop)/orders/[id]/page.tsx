import { Suspense } from "react";

import OrderDetailView from "@/features/orders/components/OrderDetailView";

export default function OrderDetailPage() {
  return (
    <Suspense>
      <OrderDetailView />
    </Suspense>
  );
}
