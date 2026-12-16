import { RefObject, useEffect, useState } from 'react';

/**
 * Observes whether a 3D canvas container is near/in the viewport.
 * Used to pause WebGL frameloops (`frameloop={inView ? 'always' : 'never'}`)
 * and defer mounting until scrolled close for high performance.
 */
export function useInViewRender(
  ref: RefObject<Element | null>,
  rootMargin = '220px 0px'
): { isVisible: boolean; hasMounted: boolean } {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [hasMounted, setHasMounted] = useState<boolean>(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setHasMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasMounted(true);
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return { isVisible, hasMounted };
}
