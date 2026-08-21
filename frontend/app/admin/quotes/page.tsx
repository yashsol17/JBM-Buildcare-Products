import QuoteManager from "@/features/quotes/components/QuoteManager";
import BackButton from "@/components/ui/back-button";

export default function AdminQuotesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
      <QuoteManager />
    </main>
  );
}
