import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-[clamp(1.75rem,4vw+1rem,3.5rem)] font-bold text-[#214B8F]">
        JBM Buildcare Products
      </h1>
      <p className="mt-4 max-w-xl text-lg text-slate-500">
        Trusted bonding agents, plasters, and wall finishing solutions for
        modern construction.
      </p>
      <Link
        href="/products"
        className="mt-8 flex items-center gap-1 rounded-xl bg-[#214B8F] px-6 py-3 font-medium text-white hover:bg-[#173A70]"
      >
        Browse Products <ArrowRight className="h-4 w-4" />
      </Link>
    </main>
  );
}
