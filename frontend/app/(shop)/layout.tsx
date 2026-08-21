import StorefrontHeader from "@/features/shop/components/StorefrontHeader";
import StorefrontFooter from "@/features/shop/components/StorefrontFooter";
import AccountCompletionGate from "@/features/shop/components/AccountCompletionGate";
import WhatsAppButton from "@/features/shop/components/WhatsAppButton";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <StorefrontHeader />
      <AccountCompletionGate />
      <div className="flex-1">{children}</div>
      <StorefrontFooter />
      <WhatsAppButton />
    </div>
  );
}
