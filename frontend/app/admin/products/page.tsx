import ProductManager from "@/features/products/components/ProductManager";
import BackButton from "@/components/ui/back-button";

export default function AdminProductsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
      <ProductManager />
    </main>
  );
}
