import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ParticleWordmarkProps {
  text?: string;
}

interface DotParticle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

/**
 * Full-width interactive dot-matrix particle wordmark for the OVAL GLOBAL footer.
 * Particles gently repel and shimmer when the pointer sweeps across them,
 * snapping smoothly back into crisp architectural letterforms.
 */
export const ParticleWordmark: React.FC<ParticleWordmarkProps> = ({ text = 'OVAL GLOBAL' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let particles: DotParticle[] = [];
    const mouse = { x: -9999, y: -9999, radius: 92 };

    const buildParticles = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = Math.max(110, Math.min(200, Math.round(width * 0.145)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rasterize typography onto an offscreen canvas to sample dot grid
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(height * 0.82, width / (text.length * 0.68));
      octx.fillStyle = '#FFFFFF';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `700 ${fontSize}px "Space Grotesk", Arial, sans-serif`;
      octx.fillText(text, width / 2, height / 2 + 2);

      const data = octx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 4 : width < 1024 ? 5 : 6;
      const next: DotParticle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha > 128) {
            const isAccent = (x + y) % 19 === 0;
            next.push({
              x,
              y,
              originX: x,
              originY: y,
              vx: 0,
              vy: 0,
              color: isAccent ? '#38BDF8' : 'rgba(234, 242, 255, 0.72)',
              size: width < 640 ? 1.4 : 1.85,
            });
          }
        }
      }
      particles = next;
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius && dist > 0.01) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.vx += (dx / dist) * force * 3.8;
            p.vy += (dy / dist) * force * 3.8;
          }

          p.vx += (p.originX - p.x) * 0.085;
          p.vy += (p.originY - p.y) * 0.085;
          p.vx *= 0.8;
          p.vy *= 0.8;
          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    buildParticles();
    draw();

    canvas.addEventListener('mousemove', onMove, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', buildParticles);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', buildParticles);
    };
  }, [text, reducedMotion]);

  return (
    <div className="w-full overflow-hidden py-4" aria-label={text}>
      <canvas ref={canvasRef} className="block w-full" />
    </div>
  );
};
