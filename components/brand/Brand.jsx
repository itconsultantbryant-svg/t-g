import Image from 'next/image';
import { cn } from '../../lib/utils.js';

/**
 * Primary logo — transparent background (artwork only, no plate).
 * For light/white surfaces: dark wordmark reads correctly.
 */
export function LogoPrimary({ className = 'h-10 w-auto', priority = false }) {
  return (
    <Image src="/brand/tapgo-primary.webp" alt="Tap&Go — Cashless Payments" priority={priority}
      width={758} height={227} className={cn('object-contain', className)} />
  );
}

/**
 * Reversed (secondary) logo — transparent background.
 * For deep-purple/dark surfaces: white wordmark reads correctly.
 */
export function LogoReversed({ className = 'h-10 w-auto', priority = false }) {
  return (
    <Image src="/brand/tapgo-reversed.webp" alt="Tap&Go — Cashless Payments" priority={priority}
      width={751} height={220} className={cn('object-contain', className)} />
  );
}

export function DemoBanner() {
  return (
    <div role="status" className="bg-accent text-white text-center text-[11px] sm:text-xs font-bold tracking-wide px-3 py-1.5">
      DEMO MODE — No real funds · Sandbox data only · PIN 2580
    </div>
  );
}
