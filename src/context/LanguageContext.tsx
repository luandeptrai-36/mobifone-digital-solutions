import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  EN_STATIC_DICTIONARY,
  EN_DYNAMIC_RULES,
  EN_PLACEHOLDER_DICTIONARY
} from './enTranslations';

export type AppLanguage = 'vi' | 'en';

export interface BiLingualText {
  vi: string;
  en: string;
}

export interface TranslateFn {
  (viText: string, enText: string): string;
  (textObj: BiLingualText): string;
}

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: TranslateFn;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'vi',
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: ((viOrObj: string | BiLingualText) =>
    typeof viOrObj === 'string' ? viOrObj : viOrObj.vi) as TranslateFn
});

export const useLanguage = () => useContext(LanguageContext);

const VI_TO_EN_DICTIONARY = EN_STATIC_DICTIONARY;
const DYNAMIC_TRANSLATION_RULES = EN_DYNAMIC_RULES;
const PLACEHOLDER_DICTIONARY = EN_PLACEHOLDER_DICTIONARY;

export function translateTextValue(viStr: string): string {
  const trimmed = viStr.trim();
  if (!trimmed) return viStr;

  if (VI_TO_EN_DICTIONARY[trimmed]) {
    return viStr.replace(trimmed, VI_TO_EN_DICTIONARY[trimmed]);
  }

  for (const [regex, replacement] of DYNAMIC_TRANSLATION_RULES) {
    if (regex.test(trimmed)) {
      const replaced = trimmed.replace(regex, replacement);
      return viStr.replace(trimmed, replaced);
    }
  }

  return viStr;
}

function translatePlaceholderValue(viStr: string): string {
  const trimmed = viStr.trim();
  if (!trimmed) return viStr;
  if (PLACEHOLDER_DICTIONARY[trimmed]) {
    return viStr.replace(trimmed, PLACEHOLDER_DICTIONARY[trimmed]);
  }
  return translateTextValue(viStr);
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('mobifone_lang');
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const originalTextMapRef = useRef<WeakMap<Node, string>>(new WeakMap());
  const originalPlaceholderMapRef = useRef<WeakMap<Element, string>>(new WeakMap());
  const originalTitleMapRef = useRef<WeakMap<Element, string>>(new WeakMap());
  const isApplyingRef = useRef(false);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('mobifone_lang', lang);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  const t: TranslateFn = (viOrObj: string | BiLingualText, enText?: string) => {
    if (typeof viOrObj === 'string') {
      return language === 'en' ? (enText ?? viOrObj) : viOrObj;
    }
    return language === 'en' ? viOrObj.en : viOrObj.vi;
  };

  // Synchronize DOM static text nodes, placeholders, and title tooltips with current language
  useEffect(() => {
    const applyDomTranslation = () => {
      if (isApplyingRef.current) return;
      const root = document.getElementById('root');
      if (!root) return;

      isApplyingRef.current = true;
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();

        while (node) {
          const parentTag = node.parentElement?.tagName;
          if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE') {
            const currentVal = node.nodeValue || '';
            if (!originalTextMapRef.current.has(node)) {
              originalTextMapRef.current.set(node, currentVal);
            } else {
              // Sync if React updated this text node to new content (works in both VI and EN modes)
              const storedVi = originalTextMapRef.current.get(node)!;
              const expectedEn = translateTextValue(storedVi);
              if (currentVal !== storedVi && currentVal !== expectedEn) {
                originalTextMapRef.current.set(node, currentVal);
              }
            }

            const baseVi = originalTextMapRef.current.get(node) ?? currentVal;
            const targetVal = language === 'en' ? translateTextValue(baseVi) : baseVi;
            if (node.nodeValue !== targetVal) {
              node.nodeValue = targetVal;
            }
          }
          node = walker.nextNode();
        }

        // Translate input & textarea placeholders
        const inputs = root.querySelectorAll('input[placeholder], textarea[placeholder]');
        inputs.forEach((el) => {
          const currentPh = el.getAttribute('placeholder') || '';
          if (!originalPlaceholderMapRef.current.has(el)) {
            originalPlaceholderMapRef.current.set(el, currentPh);
          } else {
            const storedPh = originalPlaceholderMapRef.current.get(el)!;
            const expectedEnPh = translatePlaceholderValue(storedPh);
            if (currentPh !== storedPh && currentPh !== expectedEnPh) {
              originalPlaceholderMapRef.current.set(el, currentPh);
            }
          }
          const basePh = originalPlaceholderMapRef.current.get(el) ?? currentPh;
          const targetPh = language === 'en' ? translatePlaceholderValue(basePh) : basePh;
          if (currentPh !== targetPh) {
            el.setAttribute('placeholder', targetPh);
          }
        });

        // Translate element title attributes (tooltips)
        const titledEls = root.querySelectorAll('[title]');
        titledEls.forEach((el) => {
          const currentTitle = el.getAttribute('title') || '';
          if (!originalTitleMapRef.current.has(el)) {
            originalTitleMapRef.current.set(el, currentTitle);
          } else {
            const storedTitle = originalTitleMapRef.current.get(el)!;
            const expectedEnTitle = translateTextValue(storedTitle);
            if (currentTitle !== storedTitle && currentTitle !== expectedEnTitle) {
              originalTitleMapRef.current.set(el, currentTitle);
            }
          }
          const baseTitle = originalTitleMapRef.current.get(el) ?? currentTitle;
          const targetTitle = language === 'en' ? translateTextValue(baseTitle) : baseTitle;
          if (currentTitle !== targetTitle) {
            el.setAttribute('title', targetTitle);
          }
        });
      } finally {
        isApplyingRef.current = false;
      }
    };

    applyDomTranslation();

    const root = document.getElementById('root');
    if (!root) return;

    const observer = new MutationObserver(() => {
      if (!isApplyingRef.current) {
        applyDomTranslation();
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => observer.disconnect();
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
