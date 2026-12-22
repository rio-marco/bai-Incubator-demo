import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  priority?: boolean;
};

export function BrandLogo({ className = "", priority = false }: BrandLogoProps) {
  return (
    <Image
      src="/bai-logo.jpeg"
      alt="BAI Incubator"
      width={1280}
      height={720}
      priority={priority}
      className={`block rounded-xl object-contain ${className}`}
    />
  );
}
