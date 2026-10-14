import { Building2, HardHat, Leaf, ShieldCheck } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";

const FEATURES = [
  { icon: ShieldCheck, label: "Reliable Quality" },
  { icon: HardHat, label: "Built for Professionals" },
  { icon: Leaf, label: "Sustainable Solutions" },
  { icon: Building2, label: "Stronger Structures" },
];

/**
 * Raw construction-site footage, not a designed graphic — unlike the old
 * static banners, nothing here (logo, tagline, feature badges) is baked
 * into the pixels, so this component renders all of it as a real HTML
 * overlay on top of the video instead of just displaying an image.
 *
 * autoPlay+muted+playsInline is the combination mobile Safari/Chrome
 * actually allow to autoplay without a tap; `poster` shows the old static
 * banner frame instantly while the (2.8MB) video is still loading, so there's
 * never a blank flash. Muted throughout — this is ambient background
 * footage, not something with its own soundtrack to hear.
 */
export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-ink-900">
      <div className="relative aspect-[4/5] w-full sm:aspect-[21/9]">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/images/backgrounds/hero-banner.png"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/images/backgrounds/hero-banner-video.mp4" type="video/mp4" />
        </video>

        {/* Scrim so white text stays legible regardless of how bright any
            given frame of the footage is — strongest over the text corner,
            fading out toward the opposite side rather than flattening the
            whole video under one uniform tint. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent sm:bg-gradient-to-r sm:from-black/80 sm:via-black/40 sm:to-transparent"
        />

        <div className="absolute inset-0 flex flex-col justify-end gap-4 p-6 sm:w-[58%] sm:justify-center sm:gap-5 sm:p-10 lg:p-14">
          <BrandLogo
            size="lg"
            tone="onDark"
            tagline="Where Future Meets Innovation"
            priority
          />

          <p className="max-w-md text-sm text-white/85 sm:text-base">
            High-performance bonding agents, plasters, wall finishing
            solutions and more — for a stronger, safer and brighter
            tomorrow.
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-y-3">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-white sm:text-sm">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
