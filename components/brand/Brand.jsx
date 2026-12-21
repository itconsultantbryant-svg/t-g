import Image from 'next/image';
import { cn } from '../../lib/utils.js';

/**
 * Primary logo — transparent background.
 * For light/white surfaces: dark wordmark reads correctly.
 */
export function LogoPrimary({ className = 'h-10 w-auto', priority = false }) {
  return (
    <Image src="/brand/tapgo-primary.webp" alt="Tap&Go — Cashless Payments" priority={priority}
      width={758} height={227} className={cn('object-contain', className)} />
  );
}

/**
 * Secondary logo — WITH its deep-purple background (as supplied).
 * Use on splash screens and purple/dark brand surfaces; pair with
 * .bg-logo-deep so the artwork blends seamlessly.
 */
export function LogoSecondary({ className = 'h-10 w-auto', priority = false }) {
  return (
    <Image src="/brand/tapgo-secondary-bg.webp" alt="Tap&Go — Cashless Payments" priority={priority}
      width={798} height={288} className={cn('object-contain', className)} />
  );
}

/** Alias kept for existing imports — now renders the background version. */
export function LogoReversed(props) {
  return <LogoSecondary {...props} />;
}

export function DemoBanner() {
  return (
    <div role="status" className="bg-accent px-3 py-1.5 text-center text-[11px] font-bold tracking-wide text-white sm:text-xs">
      DEMO · No real funds · PIN 2580
    </div>
  );
}
