import InventoryManager from "@/features/products/components/InventoryManager";
import StockHistory from "@/features/products/components/StockHistory";
import BatchQrGenerator from "@/features/batches/components/BatchQrGenerator";
import BackButton from "@/components/ui/back-button";

export default function AdminInventoryPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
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
