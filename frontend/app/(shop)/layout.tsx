import StorefrontHeader from "@/features/shop/components/StorefrontHeader";
import StorefrontFooter from "@/features/shop/components/StorefrontFooter";
import AccountCompletionGate from "@/features/shop/components/AccountCompletionGate";
import WhatsAppButton from "@/features/shop/components/WhatsAppButton";
import PushTokenRegistrar from "@/features/push/components/PushTokenRegistrar";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      {/* Was staff-only (see PushTokenRegistrar's own doc comment) — mounted
          here too so a customer's device actually registers for push, not
          just admin/manager ones. The component already no-ops safely
          without a signed-in user or outside the Android app's WebView. */}
      <PushTokenRegistrar />
      <StorefrontHeader />
      <AccountCompletionGate />
      <div className="flex-1">{children}</div>
      <StorefrontFooter />
      <WhatsAppButton />
    </div>
  );
}
