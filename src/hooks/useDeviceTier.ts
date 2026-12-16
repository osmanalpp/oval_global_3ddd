import { useEffect, useState } from 'react';

export type DeviceTier = 'desktop' | 'tablet' | 'mobile';

export function useDeviceTier(): { tier: DeviceTier; dpr: [number, number] } {
  const [tier, setTier] = useState<DeviceTier>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth < 768) return 'mobile';
    if (window.innerWidth < 1100) return 'tablet';
    return 'desktop';
  });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 768) setTier('mobile');
      else if (w < 1100) setTier('tablet');
      else setTier('desktop');
    };
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  const dpr: [number, number] =
    tier === 'mobile' ? [1, 1.25] : tier === 'tablet' ? [1, 1.5] : [1, 2];

  return { tier, dpr };
}
