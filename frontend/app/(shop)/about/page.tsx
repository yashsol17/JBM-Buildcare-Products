import Link from "next/link";
import { ArrowRight, Beaker, ClipboardCheck, Factory, Layers } from "lucide-react";

export const metadata = {
  title: "About Us | JBM Buildcare Products",
  description:
    "The story behind Dolphin — JBM Buildcare Products' range of bonding agents, plasters, and wall finishing solutions.",
};

const CATEGORIES = [
  {
    icon: Layers,
    name: "Bonding Agents",
    description:
      "Tile adhesives, block jointing mortar, and gypsum bonding agents engineered for strong, lasting adhesion.",
  },
  {
    icon: Factory,
    name: "Ready-Mix Plaster",
    description:
      "Ready-to-use plaster mixes for fast, consistent wall finishing on site.",
  },
  {
    icon: Beaker,
    name: "Wall Putty & Primer",
    description:
      "Smooth, durable wall finishing products that prepare surfaces for paint.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#214B8F]">
            About Dolphin
          </p>
          <h1 className="mt-2 text-[clamp(1.5rem,3vw+1rem,2.5rem)] font-bold text-slate-800">
            Trust meets innovation, building a better future together.
          </h1>
          <p className="mt-4 text-lg text-slate-500">
            Dolphin is the construction chemicals brand of JBM Buildcare
            Products — bonding agents, plasters, and wall finishing solutions
            built for the way modern construction actually works.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#214B8F]">
          Our Story
        </p>
        <h2 className="mt-2 text-[clamp(1.25rem,1.5vw+1rem,1.75rem)] font-bold text-slate-800">
          Born from JBM Group&apos;s vision, since 1988
        </h2>
        <p className="mt-4 leading-relaxed text-slate-600">
          Dolphin traces back to 1988 and JBM Group&apos;s early work in
          construction materials. What started there has grown into a
          dedicated range of adhesives, plasters, and wall finishing products
          under the Dolphin name — built specifically for masons, contractors,
          and builders who need materials they can rely on, batch after
          batch.
        </p>
        <p className="mt-4 leading-relaxed text-slate-600">
          That focus hasn&apos;t changed: every Dolphin product exists to
          solve a real problem on a real job site, from jointing blocks to
          finishing a wall ready for paint.
        </p>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#214B8F]">
            Manufacturing &amp; Quality
          </p>
          <h2 className="mt-2 text-[clamp(1.25rem,1.5vw+1rem,1.75rem)] font-bold text-slate-800">
            Tested by batch, not just by design
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
            Every production batch is tested in-house against defined
            standard parameters — appearance, solid content, density, pH, and
            setting time — before it&apos;s cleared for dispatch. It&apos;s a
            documented, repeatable process, not a one-time claim.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border border-slate-200 p-5">
              <ClipboardCheck className="h-6 w-6 shrink-0 text-[#214B8F]" />
              <div>
                <p className="font-semibold text-slate-800">
                  Batch-tested, always
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Each batch is checked against its own test report before it
                  leaves our facility.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl border border-slate-200 p-5">
              <Beaker className="h-6 w-6 shrink-0 text-[#214B8F]" />
              <div>
                <p className="font-semibold text-slate-800">
                  Documentation on request
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Technical data sheets and lab test reports are available on
                  individual product pages as they&apos;re added.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#214B8F]">
          What We Make
        </p>
        <h2 className="mt-2 text-[clamp(1.25rem,1.5vw+1rem,1.75rem)] font-bold text-slate-800">
          Three product lines, one standard
        </h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <div key={cat.name} className="rounded-2xl border border-slate-200 p-5">
              <cat.icon className="h-6 w-6 text-[#214B8F]" />
              <p className="mt-3 font-semibold text-slate-800">{cat.name}</p>
              <p className="mt-1 text-sm text-slate-500">{cat.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center">
          <h2 className="text-[clamp(1.25rem,1.5vw+1rem,1.75rem)] font-bold text-slate-800">
            Have a project to spec out?
          </h2>
          <p className="mt-2 text-slate-500">
            Browse the full range, or get in touch for bulk and dealer
            pricing.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="flex items-center gap-1 rounded-xl bg-[#214B8F] px-6 py-3 font-medium text-white hover:bg-[#173A70]"
            >
              Browse Products <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-200 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
