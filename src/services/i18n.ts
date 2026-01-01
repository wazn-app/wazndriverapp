/**
 * i18n Configuration
 *
 * Internationalization setup for French and Arabic (RTL support).
 * Uses Capacitor Preferences for storage and react-native's I18nManager for RTL.
 *
 * Platform considerations:
 * - Native: Uses Preferences API and I18nManager
 * - Web: Uses localStorage fallback and document.dir for RTL
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { Preferences } from '@capacitor/preferences';
import 'intl-pluralrules';

import fr from '@/assets/locales/fr/common.json';
import ar from '@/assets/locales/ar/common.json';

const resources = {
  fr: { translation: fr },
  ar: { translation: ar },
};

const MODULE_TYPE: 'languageDetector' = 'languageDetector';

/**
 * Platform-aware RTL helper
 */
const RTLLanguage = {
  isRTL: false,

  setRTL(isRTL: boolean) {
    this.isRTL = isRTL;
    // Apply RTL to document for web
    if (typeof document !== 'undefined') {
      document.dir = isRTL ? 'rtl' : 'ltr';
    }
    // For native, I18nManager mock will handle this
    if (typeof (globalThis as any).I18nManager !== 'undefined') {
      const I18nManager = (globalThis as any).I18nManager;
      if (I18nManager.isRTL !== isRTL) {
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);
      }
    }
  },

  getIsRTL(): boolean {
    return this.isRTL;
  },
};

/**
 * Storage helper for web (localStorage) and native (Capacitor Preferences)
 */
const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      // Try Capacitor first (works on web too)
      const { value } = await Preferences.get({ key });
      if (value !== null) {
        return value;
      }
    } catch (e) {
      // Preferences not available, use localStorage
      console.warn('[i18n] Preferences not available, using localStorage');
    }

    // Fallback to localStorage for web
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await Preferences.set({ key, value });
    } catch (e) {
      // Preferences not available, use localStorage
      console.warn('[i18n] Preferences not available, using localStorage');
    }

    // Fallback to localStorage for web
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  },
};

const languageDetector = {
  type: MODULE_TYPE,
  async: true,
  detect: async (callback: (lang: string) => void) => {
    try {
      const storedLanguage = await storage.getItem('user_language');
      const locale = storedLanguage || 'fr';

      // Update RTL settings
      const isRTL = locale === 'ar';
      RTLLanguage.setRTL(isRTL);

      callback(locale);
    } catch (error) {
      console.warn('[i18n] Error reading language:', error);
      callback('fr');
    }
  },
  init: () => {},
  cacheUserLanguage: async (language: string) => {
    // Save language preference to storage
    await storage.setItem('user_language', language);

    // Update RTL settings for Arabic
    const isRTL = language === 'ar';
    RTLLanguage.setRTL(isRTL);
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    }
  });

export default i18n;
