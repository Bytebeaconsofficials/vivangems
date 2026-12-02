import Image from 'next/image';

/** Vivan Gems logo. public/logo-trim.webp is public/logo.png with its transparent padding cropped. */
export function Logo({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image className={`logo ${className}`} src="/logo-trim.webp" alt="Vivan Gems" width={1968} height={586}
      sizes="(max-width:767px) 160px, 900px" priority={priority} />
  );
}
