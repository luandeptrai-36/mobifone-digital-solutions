import React, { useEffect, useMemo, useState } from 'react';
import { useSprings, useSpring, animated } from '@react-spring/web';
import { useMotionPreference } from '../context/MotionContext';

interface RaindropMeta {
  id: number;
  leftPercent: number;
  lengthPx: number;
  widthPx: number;
  opacity: number;
  durationMs: number;
  delayMs: number;
  driftX: number;
  layer: 'far' | 'mid' | 'near';
  colorStop: string;
  tipColor: string;
}

/**
 * Gentle Micro-Rain Overlay powered by React Spring (@react-spring/web).
 * - Positioned directly above BackgroundScene3D (z-[2]) and behind glassmorphism cards (z-10)
 *   so .glass-card backdrop-filter naturally refracts the falling droplets for multi-layered depth.
 * - Uses 3 depth tiers (far, mid, near) with React Spring continuous loop springs + mouse parallax spring.
 * - Controlled by the global MotionPreferenceContext and scales droplet count on mobile for 60fps Lenis scrolling.
 */
export const SpringRainOverlay: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const { effectiveReducedMotion: prefersReducedMotion } = useMotionPreference();

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)');

    const updateFlags = () => {
      setIsMobile(mqMobile.matches);
    };
    updateFlags();

    mqMobile.addEventListener('change', updateFlags);

    return () => {
      mqMobile.removeEventListener('change', updateFlags);
    };
  }, []);

  // Deterministic multi-depth raindrop configuration
  const drops = useMemo<RaindropMeta[]>(() => {
    const count = isMobile ? 22 : 44;
    const list: RaindropMeta[] = [];

    for (let i = 0; i < count; i++) {
      const seed1 = ((i * 67 + 13) % 100) / 100;
      const seed2 = ((i * 131 + 29) % 100) / 100;
      const seed3 = ((i * 197 + 53) % 100) / 100;

      const layer: RaindropMeta['layer'] =
        i % 5 === 0 ? 'near' : i % 2 === 0 ? 'mid' : 'far';

      const lengthPx =
        layer === 'near'
          ? 26 + Math.round(seed1 * 18)
          : layer === 'mid'
          ? 18 + Math.round(seed1 * 14)
          : 12 + Math.round(seed1 * 10);

      const widthPx = layer === 'near' ? 1.5 : 1;

      const opacity =
        layer === 'near'
          ? 0.36 + seed2 * 0.14
          : layer === 'mid'
          ? 0.25 + seed2 * 0.12
          : 0.15 + seed2 * 0.1;

      const durationMs =
        layer === 'near'
          ? 4200 + Math.round(seed3 * 1800)
          : layer === 'mid'
          ? 5600 + Math.round(seed3 * 2400)
          : 7200 + Math.round(seed3 * 2800);

      const delayMs = Math.round(((i * 317) % 100) * 65);
      const driftX = (seed2 - 0.5) * 18;

      const isCyan = i % 3 === 0;
      const isNavy = i % 7 === 0;

      list.push({
        id: i,
        leftPercent: (i / count) * 100 + (seed1 - 0.5) * (100 / count),
        lengthPx,
        widthPx,
        opacity,
        durationMs,
        delayMs,
        driftX,
        layer,
        colorStop: isNavy
          ? 'rgba(10, 31, 68, 0.55)'
          : isCyan
          ? 'rgba(2, 132, 199, 0.62)'
          : 'rgba(11, 92, 213, 0.62)',
        tipColor: isNavy ? '#0A1F44' : isCyan ? '#0284C7' : '#0B5CD5',
      });
    }

    return list;
  }, [isMobile]);

  // Subtle horizontal & vertical parallax spring reacting to mouse movement
  const [parallaxSpring, parallaxApi] = useSpring(() => ({
    mx: 0,
    my: 0,
    config: { mass: 1.2, tension: 75, friction: 26 },
  }));

  useEffect(() => {
    if (isMobile || prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      parallaxApi.start({
        mx: nx * 14,
        my: ny * 8,
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobile, prefersReducedMotion, parallaxApi]);

  // Individual falling springs for each micro-raindrop
  const springs = useSprings(
    drops.length,
    drops.map((d) => ({
      from: { yProgress: -0.12, sway: 0 },
      to: { yProgress: 1.12, sway: d.driftX },
      loop: true,
      delay: d.delayMs,
      pause: prefersReducedMotion,
      config: {
        duration: d.durationMs,
      },
    }))
  );

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <animated.div
      className="fixed inset-0 z-[2] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
      style={{
        transform: parallaxSpring.mx.to(
          (mx) => `translate3d(${mx.toFixed(2)}px, 0px, 0px)`
        ),
      }}
    >
      {springs.map((springStyle, idx) => {
        const drop = drops[idx];
        const streakClass =
          drop.tipColor === '#0A1F44'
            ? 'bg-gradient-to-b from-transparent via-[#0A1F44]/55 to-white/90'
            : drop.tipColor === '#0284C7'
            ? 'bg-gradient-to-b from-transparent via-[#0284C7]/60 to-white/90'
            : 'bg-gradient-to-b from-transparent via-[#0B5CD5]/60 to-white/90';

        const tipClass =
          drop.tipColor === '#0A1F44'
            ? 'bg-[#0A1F44]'
            : drop.tipColor === '#0284C7'
            ? 'bg-[#0284C7]'
            : 'bg-[#0B5CD5]';

        return (
          <animated.div
            key={drop.id}
            className="absolute top-0 will-change-transform"
            style={{
              left: `${drop.leftPercent}%`,
              width: `${drop.widthPx}px`,
              height: `${drop.lengthPx}px`,
              opacity: drop.opacity,
              transform: springStyle.yProgress.to(
                (p) =>
                  `translate3d(${(p * drop.driftX).toFixed(1)}px, ${(p * 108).toFixed(2)}vh, 0) rotate(-3deg)`
              ),
            }}
          >
            {/* Soft Gradient Rain Streak */}
            <div className={`w-full h-full rounded-full ${streakClass}`} />
            {/* Tiny Luminous Droplet Bead at Bottom Tip */}
            <div
              className={`rounded-full -mt-px ${tipClass} ${
                drop.layer === 'near'
                  ? 'w-[3px] h-[3px] -ml-[0.75px] shadow-[0_0_6px_rgba(11,92,213,0.55)]'
                  : 'w-[2px] h-[2px] -ml-[0.5px]'
              }`}
            />
          </animated.div>
        );
      })}
    </animated.div>
  );
};
