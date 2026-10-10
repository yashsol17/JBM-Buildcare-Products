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
          Raw materials, then sellable product stock below.
        </p>

        {/* Stacked full-width rather than side-by-side: every table here
            (Production Stock especially, at 7 columns) needs more room than
            a half-width column can give without forcing a horizontal scroll
            to reach its rightmost columns. */}
        <div className="mt-8 space-y-10">
          <div className="space-y-8">
            <RawMaterialsManager />
            <RawMaterialHistory />
          </div>

          <div className="space-y-8 border-t border-ink-200 pt-10">
            <InventoryManager />
            <StockHistory />
            <BatchQrGenerator />
          </div>
        </div>
      </PermissionGate>
    </main>
  );
}
