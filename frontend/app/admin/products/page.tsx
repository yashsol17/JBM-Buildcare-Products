import ProductManager from "@/features/products/components/ProductManager";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminProductsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <ProductManager />
    </main>
  );
}
