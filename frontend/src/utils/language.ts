import Taro from '@tarojs/taro';

export type Language = 'en' | 'zh';

const DEFAULT_LANGUAGE: Language = 'en';
const AVAILABLE_LANGUAGES: Language[] = ['en', 'zh'];
const LANGUAGE_STORAGE_KEY = 'app_language';

type Listener = (language: Language) => void;

class LanguageManager {
  private currentLanguage: Language;
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.currentLanguage = this.getStoredLanguage() ?? DEFAULT_LANGUAGE;
  }

  getCurrentLanguage(): Language {
    return this.currentLanguage;
  }

  setLanguage(language: Language): void {
    if (!AVAILABLE_LANGUAGES.includes(language)) return;
    this.currentLanguage = language;
    this.saveLanguage(language);
    this.notify();
  }

  toggleLanguage(): void {
    this.setLanguage(this.currentLanguage === 'en' ? 'zh' : 'en');
  }

  isChinese(): boolean {
    return this.currentLanguage === 'zh';
  }

  isEnglish(): boolean {
    return this.currentLanguage === 'en';
  }

  getAvailableLanguages(): Language[] {
    return [...AVAILABLE_LANGUAGES];
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getLanguageDisplayName(language?: Language): string {
    const lang = language ?? this.currentLanguage;
    return lang === 'zh' ? '中文' : 'English';
  }

  private notify() {
    this.listeners.forEach(fn => {
      try { fn(this.currentLanguage); } catch {}
    });
  }

  private getStoredLanguage(): Language | null {
    try {
      const v = Taro.getStorageSync(LANGUAGE_STORAGE_KEY);
      return v === 'zh' ? 'zh' : v === 'en' ? 'en' : null;
    } catch (e) {
      console.warn('Failed to get stored language:', e);
      return null;
    }
  }

  private saveLanguage(language: Language): void {
    try {
      Taro.setStorageSync(LANGUAGE_STORAGE_KEY, language);
    } catch (e) {
      // ignore storage failures
    }
  }
}

export const languageManager = new LanguageManager();

export const getCurrentLanguage = () => languageManager.getCurrentLanguage();
export const setLanguage = (lang: Language) => languageManager.setLanguage(lang);
export const toggleLanguage = () => languageManager.toggleLanguage();
export const isChinese = () => languageManager.isChinese();
export const isEnglish = () => languageManager.isEnglish();
export const subscribeToLanguageChange = (cb: (lang: Language) => void) => languageManager.subscribe(cb);
export const getLanguageDisplayName = (lang?: Language) => languageManager.getLanguageDisplayName(lang);