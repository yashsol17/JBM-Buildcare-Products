import CategoryManager from "@/features/products/components/CategoryManager";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminCategoriesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <CategoryManager />
    </main>
  );
}
