import QuoteManager from "@/features/quotes/components/QuoteManager";
import BackToDashboard from "@/features/staff/components/BackToDashboard";

export default function AdminQuotesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <QuoteManager />
    </main>
  );
}
