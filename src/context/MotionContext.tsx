import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';

export type MotionOverrideMode = 'system' | 'animate' | 'reduced';

interface MotionPreferenceContextValue {
  /** True when the user's OS/Browser has (prefers-reduced-motion: reduce) enabled */
  osPrefersReducedMotion: boolean;
  /** Current user override mode: 'system' follows OS, 'animate' forces 3D animations ON, 'reduced' forces 3D animations OFF */
  overrideMode: MotionOverrideMode;
  /** Final resolved reduced-motion boolean after applying overrideMode to osPrefersReducedMotion */
  effectiveReducedMotion: boolean;
  /** Convenience inverse of effectiveReducedMotion */
  is3DAnimationEnabled: boolean;
  /** User preference for the interactive 3D cursor particle burst */
  cursorEffectEnabled: boolean;
  /** True only when both 3D animation and cursor effect are enabled */
  effectiveCursorEffectEnabled: boolean;
  /** Explicitly set the override mode ('system' | 'animate' | 'reduced') */
  setOverrideMode: (mode: MotionOverrideMode) => void;
  /** Toggle 3D scene animation state (overrides OS setting if needed) */
  toggle3DAnimation: () => void;
  /** Toggle the 3D cursor particle burst effect */
  toggleCursorEffect: () => void;
}

const STORAGE_KEY_MOTION_OVERRIDE = 'mobifone_motion_override';
const STORAGE_KEY_CURSOR_FX = 'mobifone_cursor_fx';

const MotionPreferenceContext = createContext<MotionPreferenceContextValue>({
  osPrefersReducedMotion: false,
  overrideMode: 'system',
  effectiveReducedMotion: false,
  is3DAnimationEnabled: true,
  cursorEffectEnabled: true,
  effectiveCursorEffectEnabled: true,
  setOverrideMode: () => {},
  toggle3DAnimation: () => {},
  toggleCursorEffect: () => {},
});

/**
 * Synchronous helper for non-React or imperative GSAP callbacks to read the current
 * resolved motion state from the root DOM dataset (kept in sync by MotionPreferenceProvider).
 */
export function isGlobalReducedMotionActive(): boolean {
  if (typeof document !== 'undefined' && document.documentElement?.dataset?.reducedMotion) {
    return document.documentElement.dataset.reducedMotion === 'true';
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

export const MotionPreferenceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [osPrefersReducedMotion, setOsPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [overrideMode, setOverrideModeState] = useState<MotionOverrideMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MOTION_OVERRIDE);
      if (saved === 'animate' || saved === 'reduced' || saved === 'system') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'system';
  });

  const [cursorEffectEnabled, setCursorEffectEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURSOR_FX);
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  // Listen to OS-level prefers-reduced-motion changes in real time
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsPrefersReducedMotion(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setOsPrefersReducedMotion(e.matches);
    };

    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, []);

  const effectiveReducedMotion = useMemo(() => {
    if (overrideMode === 'animate') return false;
    if (overrideMode === 'reduced') return true;
    return osPrefersReducedMotion;
  }, [overrideMode, osPrefersReducedMotion]);

  const is3DAnimationEnabled = !effectiveReducedMotion;
  const effectiveCursorEffectEnabled = cursorEffectEnabled && is3DAnimationEnabled;

  // Keep root <html data-reduced-motion="..."> synchronized for GSAP / CSS consumers
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.reducedMotion = effectiveReducedMotion ? 'true' : 'false';
      document.documentElement.dataset.motionOverride = overrideMode;
    }
  }, [effectiveReducedMotion, overrideMode]);

  const setOverrideMode = useCallback((mode: MotionOverrideMode) => {
    setOverrideModeState(mode);
    try {
      localStorage.setItem(STORAGE_KEY_MOTION_OVERRIDE, mode);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggle3DAnimation = useCallback(() => {
    const nextMode: MotionOverrideMode = effectiveReducedMotion ? 'animate' : 'reduced';
    setOverrideMode(nextMode);
  }, [effectiveReducedMotion, setOverrideMode]);

  const toggleCursorEffect = useCallback(() => {
    setCursorEffectEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_CURSOR_FX, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const contextValue = useMemo<MotionPreferenceContextValue>(
    () => ({
      osPrefersReducedMotion,
      overrideMode,
      effectiveReducedMotion,
      is3DAnimationEnabled,
      cursorEffectEnabled,
      effectiveCursorEffectEnabled,
      setOverrideMode,
      toggle3DAnimation,
      toggleCursorEffect,
    }),
    [
      osPrefersReducedMotion,
      overrideMode,
      effectiveReducedMotion,
      is3DAnimationEnabled,
      cursorEffectEnabled,
      effectiveCursorEffectEnabled,
      setOverrideMode,
      toggle3DAnimation,
      toggleCursorEffect,
    ]
  );

  return (
    <MotionPreferenceContext.Provider value={contextValue}>
      {children}
    </MotionPreferenceContext.Provider>
  );
};

export const useMotionPreference = () => useContext(MotionPreferenceContext);
