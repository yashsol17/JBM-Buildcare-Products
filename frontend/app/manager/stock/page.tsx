import InventoryManager from "@/features/products/components/InventoryManager";
import StockHistory from "@/features/products/components/StockHistory";
import BatchQrGenerator from "@/features/batches/components/BatchQrGenerator";
import RawMaterialsManager from "@/features/raw-materials/components/RawMaterialsManager";
import RawMaterialHistory from "@/features/raw-materials/components/RawMaterialHistory";
import PermissionGate from "@/features/auth/components/PermissionGate";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function ManagerStockPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <BackToDashboard href="/manager" />
      <PermissionGate permission="MANAGE_INVENTORY" dashboardHref="/manager">
        <h1 className="text-2xl font-bold text-brand">Stock</h1>
        <p className="mt-1 text-sm text-ink-500">
          Raw materials on one side, sellable product stock on the other.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="min-w-0 space-y-8 lg:border-r lg:border-ink-200 lg:pr-8">
            <RawMaterialsManager />
            <RawMaterialHistory />
          </div>

          <div className="min-w-0 space-y-8">
            <InventoryManager />
            <StockHistory />
            <BatchQrGenerator />
          </div>
        </div>
      </PermissionGate>
    </main>
  );
}
