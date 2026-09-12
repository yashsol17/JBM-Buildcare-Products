import Image from "next/image";

/**
 * The banner image already has the logo, tagline, description and feature
 * badges baked into it — this just displays it, no text overlay.
 *
 * Two separate crops, not one image resized: the source is a wide desktop
 * banner (2094x751) with the logo/text block on the left third and the
 * product lineup on the right two-thirds. Showing that whole wide image on a
 * phone (object-cover, no cropping control) either shrinks the text to
 * unreadable size or crops it out depending on the container's aspect ratio.
 * The mobile crop keeps just the logo/tagline/feature-badges block, at an
 * aspect ratio a phone screen can actually show at a legible size.
 */
export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="relative aspect-[1150/751] w-full sm:hidden">
        <Image
          src="/images/backgrounds/hero-banner-mobile.png"
          alt="JBM Buildcare Products — Where Future Meets Innovation. High-performance bonding agents, plasters, wall finishing solutions and more."
          fill
          priority
          className="object-cover"
        />
      </div>

      <div className="relative hidden aspect-[21/8] w-full sm:block lg:aspect-[2.79/1]">
        <Image
          src="/images/backgrounds/hero-banner.png"
          alt="JBM Buildcare Products — bonding agents, plasters and wall finishing solutions"
          fill
          className="object-cover"
        />
      </div>
    </section>
  );
}
