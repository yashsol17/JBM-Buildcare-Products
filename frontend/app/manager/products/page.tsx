import ProductManager from "@/features/products/components/ProductManager";
import PermissionGate from "@/features/auth/components/PermissionGate";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function ManagerProductsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/manager" />
      <PermissionGate permission="MANAGE_PRODUCTS" dashboardHref="/manager">
        <ProductManager />
      </PermissionGate>
    </main>
  );
}
