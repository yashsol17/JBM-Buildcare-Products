import InventoryManager from "@/features/products/components/InventoryManager";
import StockHistory from "@/features/products/components/StockHistory";
import BatchQrGenerator from "@/features/batches/components/BatchQrGenerator";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminInventoryPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <InventoryManager />
      <div className="mt-8">
        <StockHistory />
      </div>
      <div className="mt-8">
        <BatchQrGenerator />
      </div>
    </main>
  );
}
