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
      <main className="min-h-screen grid lg:grid-cols-[60%_40%] bg-white">      {/* Left Branding Section */}
      <section className="hidden lg:flex relative overflow-hidden">
        {brandPanel}
      </section>

      {/* Right Authentication Section */}
      <section className="flex items-center justify-center px-6 py-10 bg-slate-50">
        {children}
      </section>
    </main>
  );
}