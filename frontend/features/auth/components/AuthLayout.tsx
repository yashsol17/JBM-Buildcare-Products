import Image from "next/image";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  brandPanel: ReactNode;
}

export default function AuthLayout({
  children,
  brandPanel,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-surface lg:grid-cols-[60%_40%]">
      {/* Left Branding Section */}
      <section className="hidden lg:flex relative overflow-hidden">
        {brandPanel}
      </section>

      {/* Right Authentication Section — a soft gradient plus the same
          blueprint watermark used in the header, so the glass card has
          something underneath it to actually be translucent against. */}
      <section className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-subtle via-surface to-ink-100 px-6 py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Image
            src="/images/backgrounds/construction-blueprint.png"
            alt=""
            fill
            className="object-cover opacity-[0.06]"
          />
        </div>
        <div className="relative z-10 w-full flex items-center justify-center">
          {children}
        </div>
      </section>
    </main>
  );
}