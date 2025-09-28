import { useState, useEffect } from 'react';
import { Language, languageManager } from './language';
import { Theme, themeManager } from './theme';

/**
 * React hook for language management
 */
export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(languageManager.getCurrentLanguage());

  useEffect(() => {
    const unsubscribe = languageManager.subscribe((newLanguage) => {
      setLanguageState(newLanguage);
    });

    return unsubscribe;
  }, []);

  const setLanguage = (newLanguage: Language) => {
    languageManager.setLanguage(newLanguage);
  };

  const toggleLanguage = () => {
    languageManager.toggleLanguage();
  };

  return {
    language,
    setLanguage,
    toggleLanguage,
    isChinese: languageManager.isChinese(),
    isEnglish: languageManager.isEnglish(),
    availableLanguages: languageManager.getAvailableLanguages(),
    getDisplayName: languageManager.getLanguageDisplayName.bind(languageManager)
  };
}

/**
 * React hook for theme management
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(themeManager.getCurrentTheme());

  useEffect(() => {
    const unsubscribe = themeManager.subscribe((newTheme) => {
      setThemeState(newTheme);
    });

    return unsubscribe;
  }, []);

  const setTheme = (newTheme: Theme) => {
    themeManager.setTheme(newTheme);
  };

  const toggleTheme = () => {
    themeManager.toggleTheme();
  };

  return {
    theme,
    setTheme,
    toggleTheme,
    isDark: themeManager.isDark(),
    isLight: themeManager.isLight(),
    availableThemes: themeManager.getAvailableThemes(),
    getDisplayName: themeManager.getThemeDisplayName.bind(themeManager),
    getColors: themeManager.getThemeColors.bind(themeManager)
  };
}