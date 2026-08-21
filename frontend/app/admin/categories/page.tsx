import CategoryManager from "@/features/products/components/CategoryManager";
import BackButton from "@/components/ui/back-button";

export default function AdminCategoriesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
      <CategoryManager />
    </main>
  );
}
