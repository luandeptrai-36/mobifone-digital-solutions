import React, { useEffect, useRef, useState, createContext, useContext } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { useLanguage, translateTextValue } from '../../context/LanguageContext';
import { useMotionPreference, isGlobalReducedMotionActive } from '../../context/MotionContext';
import {
  FACTS,
  FactKey,
  FALLBACK_UNVERIFIED_VI,
  FALLBACK_UNVERIFIED_EN
} from '../../data/facts';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Helper to detect effective reduced motion preference via global MotionContext
const prefersReducedMotion = (): boolean => {
  return isGlobalReducedMotionActive();
};

// Helper to detect desktop fine pointer (disables TiltedCard & Magnet on mobile/touch)
const isDesktopFinePointer = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.innerWidth >= 768
  );
};

// ============================================================================
// 1. LENIS + GSAP SCROLLTRIGGER SMOOTH SCROLL PROVIDER
// ============================================================================
const LenisContext = createContext<Lenis | null>(null);

export const useLenis = () => useContext(LenisContext);

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const { effectiveReducedMotion } = useMotionPreference();

  useEffect(() => {
    if (effectiveReducedMotion) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5
    });

    setLenisInstance(lenis);

    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [effectiveReducedMotion]);

  return <LenisContext.Provider value={lenisInstance}>{children}</LenisContext.Provider>;
};

// ============================================================================
// 2. REACT BITS: SplitText (Word-by-Word Reveal — Transform & Opacity Only)
// ============================================================================
interface SplitTextProps {
  text: string;
  className?: string;
  stagger?: number;
  duration?: number;
}

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  stagger = 0.045,
  duration = 0.75
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const { language } = useLanguage();
  const localizedText = language === 'en' ? translateTextValue(text) : text;
  const words = localizedText.split(' ');

  useGSAP(
    () => {
      if (!containerRef.current || prefersReducedMotion()) return;
      const nodes = containerRef.current.querySelectorAll('.rb-split-word');
      if (!nodes.length) return;

      gsap.fromTo(
        nodes,
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration,
          stagger,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 92%',
            once: true
          }
        }
      );
    },
    { scope: containerRef, dependencies: [localizedText] }
  );

  return (
    <span ref={containerRef} className={`inline ${className}`}>
      {words.map((word, index) => (
        <span
          key={`${index}-${word}`}
          className="rb-split-word inline-block will-change-[transform,opacity]"
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
};

// ============================================================================
// 3. REACT BITS: BlurText (Soft Staggered Word Reveal — Transform & Opacity Only)
// ============================================================================
interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  animateBy?: 'words' | 'letters';
}

export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = '',
  delay = 0.03,
  duration = 0.7,
  animateBy = 'words'
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const { language } = useLanguage();
  const localizedText = language === 'en' ? translateTextValue(text) : text;
  const segments = animateBy === 'words' ? localizedText.split(' ') : localizedText.split('');

  useGSAP(
    () => {
      if (!containerRef.current || prefersReducedMotion()) return;
      const items = containerRef.current.querySelectorAll('.rb-blur-segment');
      if (!items.length) return;

      gsap.fromTo(
        items,
        {
          opacity: 0,
          y: 16,
          scale: 0.96
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration,
          stagger: delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 92%',
            once: true
          }
        }
      );
    },
    { scope: containerRef, dependencies: [localizedText] }
  );

  return (
    <span ref={containerRef} className={`inline ${className}`}>
      {segments.map((seg, idx) => (
        <span
          key={`${idx}-${seg}`}
          className="rb-blur-segment inline-block will-change-[transform,opacity]"
        >
          {seg}
          {animateBy === 'words' && idx < segments.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
};

// ============================================================================
// 4. REACT BITS: SpotlightCard (Interactive Mouse-Tracking Radial Spotlight)
// ============================================================================
interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(11, 92, 213, 0.08)',
  onClick
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !isDesktopFinePointer()) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (isDesktopFinePointer()) setOpacity(1);
      }}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity,
          background: `radial-gradient(480px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 45%)`
        }}
      />
      {children}
    </div>
  );
};

// ============================================================================
// 5. REACT BITS: Magnet (GSAP QuickTo Magnetic Pull + Hover Scale 1.04, Desktop Only)
// ============================================================================
interface MagnetProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const Magnet: React.FC<MagnetProps> = ({
  children,
  strength = 0.25,
  className = ''
}) => {
  const magnetRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = magnetRef.current;
      if (!el || prefersReducedMotion() || !isDesktopFinePointer()) return;

      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      const scaleTo = gsap.quickTo(el, 'scale', { duration: 0.6, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        if (!isDesktopFinePointer() || prefersReducedMotion()) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        xTo((e.clientX - centerX) * strength);
        yTo((e.clientY - centerY) * strength);
        scaleTo(1.04);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
        scaleTo(1);
      };

      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);

      return () => {
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
      };
    },
    { scope: magnetRef }
  );

  return (
    <div ref={magnetRef} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
};

// ============================================================================
// 6. REACT BITS: CountUp (GSAP Numeric Tween Counter — Only Runs When verified === true)
// ============================================================================
export const UnverifiedDot: React.FC<{ className?: string }> = () => {
  return null;
};

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  separator?: string;
  decimalChar?: string;
  padStartDigits?: number;
  className?: string;
  verified?: boolean;
  factKey?: FactKey;
}

export const CountUp: React.FC<CountUpProps> = ({
  to,
  from = 0,
  duration = 0.9,
  suffix = '',
  prefix = '',
  decimals = 0,
  separator = '.',
  decimalChar = '.',
  padStartDigits = 0,
  className = '',
  verified,
  factKey
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const { language } = useLanguage();
  const isVerified = factKey ? FACTS[factKey]?.verified ?? false : (verified ?? true);
  const localizedPrefix = language === 'en' ? translateTextValue(prefix) : prefix;
  const localizedSuffix = language === 'en' ? translateTextValue(suffix) : suffix;

  const formatNumber = (val: number) => {
    const fixed = val.toFixed(decimals);
    const parts = fixed.split('.');
    if (padStartDigits > 0) {
      parts[0] = parts[0].padStart(padStartDigits, '0');
    } else if (separator) {
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    }
    return `${localizedPrefix}${parts.join(decimalChar)}${localizedSuffix}`;
  };

  useGSAP(
    () => {
      // Only run CountUp animation when verified is true
      if (!isVerified || !spanRef.current || prefersReducedMotion()) return;
      const counterObj = { val: from };

      gsap.to(counterObj, {
        val: to,
        duration,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: spanRef.current,
          start: 'top 92%',
          once: true
        },
        onUpdate: () => {
          if (!spanRef.current) return;
          spanRef.current.textContent = formatNumber(counterObj.val);
        }
      });
    },
    {
      scope: spanRef,
      dependencies: [to, localizedPrefix, localizedSuffix, decimals, separator, decimalChar, isVerified, language]
    }
  );

  if (!isVerified) {
    if (import.meta.env.PROD) {
      return (
        <span className={className}>
          {language === 'en' ? FALLBACK_UNVERIFIED_EN : FALLBACK_UNVERIFIED_VI}
        </span>
      );
    }
    return <span className={className}>{formatNumber(to)}</span>;
  }

  return (
    <span ref={spanRef} className={className}>
      {formatNumber(to)}
    </span>
  );
};

interface FactValueProps {
  factKey?: FactKey;
  valueVi?: string;
  valueEn?: string;
  verified?: boolean;
  countUp?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
  fallbackVi?: string;
  fallbackEn?: string;
}

export const FactValue: React.FC<FactValueProps> = ({
  factKey,
  valueVi,
  valueEn,
  verified,
  countUp = false,
  prefix = '',
  suffix = '',
  className = '',
  fallbackVi = FALLBACK_UNVERIFIED_VI,
  fallbackEn = FALLBACK_UNVERIFIED_EN
}) => {
  const { language } = useLanguage();
  const fact = factKey ? FACTS[factKey] : undefined;
  const isVerified = fact ? fact.verified : (verified ?? false);
  const resolvedVi = valueVi ?? fact?.valueVi ?? '';
  const resolvedEn = valueEn ?? fact?.valueEn ?? resolvedVi;
  const displayValue = language === 'en' ? resolvedEn : resolvedVi;

  if (isVerified) {
    if (countUp && fact?.numericValue !== undefined) {
      return (
        <CountUp
          to={fact.numericValue}
          decimals={fact.decimals ?? 0}
          prefix={prefix || (language === 'en' ? fact.prefixEn : fact.prefixVi) || ''}
          suffix={suffix || (language === 'en' ? fact.suffixEn : fact.suffixVi) || ''}
          separator={fact.separator ?? '.'}
          verified={true}
          className={className}
        />
      );
    }
    return (
      <span className={className}>
        {prefix}
        {displayValue}
        {suffix}
      </span>
    );
  }

  if (import.meta.env.PROD) {
    return (
      <span className={className}>
        {language === 'en' ? fallbackEn : fallbackVi}
      </span>
    );
  }

  return (
    <span className={className}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
};

// ============================================================================
// 7. REACT BITS: TiltedCard (GSAP 3D Perspective Tilt, Max 8deg, Desktop Only)
// ============================================================================
interface TiltedCardProps {
  children: React.ReactNode;
  maxTilt?: number;
  className?: string;
}

export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  maxTilt = 8,
  className = ''
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = cardRef.current;
      if (!el || prefersReducedMotion() || !isDesktopFinePointer()) return;

      const rXTo = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3.out' });
      const rYTo = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3.out' });

      gsap.set(el, { transformPerspective: 1000 });

      const onMove = (e: MouseEvent) => {
        if (!isDesktopFinePointer() || prefersReducedMotion()) return;
        const rect = el.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width - 0.5;
        const yPct = (e.clientY - rect.top) / rect.height - 0.5;
        rYTo(xPct * maxTilt * 2);
        rXTo(-yPct * maxTilt * 2);
      };

      const onLeave = () => {
        rXTo(0);
        rYTo(0);
      };

      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);

      return () => {
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
      };
    },
    { scope: cardRef, dependencies: [maxTilt] }
  );

  return (
    <div ref={cardRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
};

// ============================================================================
// 8. REACT BITS: ShinyText (Highlighted Brand & Solution Name Shimmer)
// ============================================================================
interface ShinyTextProps {
  text: string;
  className?: string;
}

export const ShinyText: React.FC<ShinyTextProps> = ({ text, className = '' }) => {
  const { language } = useLanguage();
  const localizedText = language === 'en' ? translateTextValue(text) : text;

  return (
    <span
      className={`bg-gradient-to-r from-[#0A1F44] via-[#0B5CD5] to-[#0284C7] bg-[length:200%_auto] bg-clip-text text-transparent font-bold ${className}`}
    >
      {localizedText}
    </span>
  );
};

// ============================================================================
// 9. GSAP SCROLLTRIGGER.BATCH HOOK FOR SOLUTION CARDS
//    (y: 60 -> 0, opacity: 0 -> 1, stagger: 0.15, once: true, power3.out)
// ============================================================================
export const useBatchScrollReveal = (
  scopeRef: React.RefObject<HTMLElement | null>,
  selector: string = '.rb-batch-card',
  deps: any[] = []
) => {
  useGSAP(
    () => {
      if (!scopeRef.current || prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>(selector, scopeRef.current);
      if (!cards.length) return;

      const triggers = ScrollTrigger.batch(cards, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { opacity: 0, y: 60 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.15,
              ease: 'power3.out',
              overwrite: true,
              clearProps: 'transform,opacity'
            }
          );
        }
      });

      ScrollTrigger.refresh();

      return () => {
        triggers.forEach((t) => t.kill());
      };
    },
    { scope: scopeRef, dependencies: deps }
  );
};
