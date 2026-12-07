'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogoReversed } from './brand/Brand.jsx';

const TAGLINE = ['TAP.', 'PAY.', 'GO.'];

/** Splash screen on app load: reversed logo on deep purple, animated tagline. */
export default function Splash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('tg_splashed')) {
      setVisible(false);
      return;
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => {
      setVisible(false);
      try { sessionStorage.setItem('tg_splashed', '1'); } catch {}
    }, reduce ? 500 : 2300);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div key="splash" role="status" aria-label="Tap&Go loading"
          initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.45, ease: 'easeOut' }}
          className="bg-art-dark fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-white">
          <motion.div initial={{ opacity: 0, scale: 0.92, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
            <LogoReversed className="h-28 w-auto sm:h-36" priority />
          </motion.div>
          <div className="mt-6 flex gap-2 text-2xl font-extrabold tracking-[.25em] sm:text-3xl" aria-label="Tap. Pay. Go.">
            {TAGLINE.map((w, i) => (
              <motion.span key={w}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + i * 0.28, duration: 0.4, ease: 'easeOut' }}
                className={i === 2 ? 'text-accent' : 'text-white'}>
                {w}
              </motion.span>
            ))}
          </div>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 1.4, ease: 'easeInOut' }}
            className="mt-6 h-1 w-44 origin-left rounded-full bg-accent" />
          <div className="absolute inset-x-0 bottom-0 pb-8 text-center">
            <p className="text-sm font-semibold text-white/85">© 2026 Tap&Go. All Rights Reserved.</p>
            <p className="mt-1 text-xs tracking-widest text-white/50">Version 1.1.1.0</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
