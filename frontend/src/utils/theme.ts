import Taro from '@tarojs/taro';

export type Theme = 'light' | 'dark';

const DEFAULT_THEME: Theme = 'light';
const AVAILABLE_THEMES: Theme[] = ['light', 'dark'];
const THEME_STORAGE_KEY = 'app_theme';

type Listener = (theme: Theme) => void;

class ThemeManager {
  private currentTheme: Theme;
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.currentTheme = this.getStoredTheme() ?? DEFAULT_THEME;
    this.applyThemeToDOM(this.currentTheme);
  }

  private applyThemeToDOM(theme: Theme): void {
    try {
      // Apply theme class to document body for CSS custom properties
      if (typeof document !== 'undefined') {
        document.body.className = document.body.className
          .replace(/theme-\w+/g, '')
          .trim() + ` theme-${theme}`;
      }
    } catch (e) {
      // ignore DOM errors in WeApp
    }
  }

  getCurrentTheme(): Theme {
    return this.currentTheme;
  }

  setTheme(theme: Theme): void {
    if (!AVAILABLE_THEMES.includes(theme)) return;
    this.currentTheme = theme;
    this.saveTheme(theme);
    this.applyThemeToDOM(theme);
    this.notify();
  }

  toggleTheme(): void {
    this.setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
  }

  isDark(): boolean {
    return this.currentTheme === 'dark';
  }

  isLight(): boolean {
    return this.currentTheme === 'light';
  }

  getAvailableThemes(): Theme[] {
    return [...AVAILABLE_THEMES];
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getThemeDisplayName(theme?: Theme): string {
    const t = theme ?? this.currentTheme;
    return t === 'dark' ? 'Dark' : 'Light';
  }

  getThemeColors(theme?: Theme): Record<string, string> {
    const t = theme ?? this.currentTheme;
    if (t === 'dark') {
      return {
        primary: '#0d6efd',
        secondary: '#6c757d',
        background: '#121212',
        surface: '#1e1e1e',
        text: '#ffffff',
        textSecondary: '#adb5bd',
        border: '#343a40',
        shadow: 'rgba(0, 0, 0, 0.3)'
      };
    }
    return {
      primary: '#007bff',
      secondary: '#6c757d',
      background: '#ffffff',
      surface: '#f8f9fa',
      text: '#212529',
      textSecondary: '#6c757d',
      border: '#dee2e6',
      shadow: 'rgba(0, 0, 0, 0.1)'
    };
  }

  private notify() {
    this.listeners.forEach(fn => {
      try { fn(this.currentTheme); } catch {}
    });
  }

  private getStoredTheme(): Theme | null {
    try {
      const v = Taro.getStorageSync(THEME_STORAGE_KEY);
      return v === 'dark' ? 'dark' : v === 'light' ? 'light' : null;
    } catch {
      return null;
    }
  }

  private saveTheme(theme: Theme): void {
    try {
      Taro.setStorageSync(THEME_STORAGE_KEY, theme);
    } catch (e) {
      // ignore storage failures in WeApp
    }
  }
}

export const themeManager = new ThemeManager();

export const getCurrentTheme = () => themeManager.getCurrentTheme();
export const setTheme = (theme: Theme) => themeManager.setTheme(theme);
export const toggleTheme = () => themeManager.toggleTheme();
export const isDark = () => themeManager.isDark();
export const isLight = () => themeManager.isLight();
export const subscribeToThemeChange = (cb: (theme: Theme) => void) => themeManager.subscribe(cb);
export const getThemeDisplayName = (theme?: Theme) => themeManager.getThemeDisplayName(theme);
export const getThemeColors = (theme?: Theme) => themeManager.getThemeColors(theme);