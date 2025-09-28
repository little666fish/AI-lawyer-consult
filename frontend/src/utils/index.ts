// Language utilities
export {
  type Language,
  type LanguageConfig,
  languageManager,
  getCurrentLanguage,
  setLanguage,
  toggleLanguage,
  isChinese,
  isEnglish,
  subscribeToLanguageChange,
  getLanguageDisplayName
} from './language';

// Theme utilities
export {
  type Theme,
  type ThemeConfig,
  themeManager,
  getCurrentTheme,
  setTheme,
  toggleTheme,
  isDark,
  isLight,
  subscribeToThemeChange,
  getThemeDisplayName,
  getThemeColors
} from './theme';

// React hooks
export {
  useLanguage,
  useTheme
} from './hooks';