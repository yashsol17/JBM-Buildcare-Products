import Image from "next/image";

export default function BrandPanel() {
  return (
    
      <div className="relative h-full w-full bg-white p-8">
      <Image
        src="/images/backgrounds/bag-lineup-transparent.png"
        alt="Dolphin Brand"
        fill
        priority
        className="object-contain"      />
    </div>
  );
}