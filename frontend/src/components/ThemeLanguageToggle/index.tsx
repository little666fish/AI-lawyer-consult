import React from 'react'
import { View, Button } from '@tarojs/components'
import { useTheme, useLanguage } from '../../utils'
import './index.less'

interface ThemeLanguageToggleProps {
  className?: string
}

const ThemeLanguageToggle: React.FC<ThemeLanguageToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme()
  const { language, toggleLanguage } = useLanguage()

  return (
    <View className={`theme-language-toggle ${className}`}>
      <Button 
        className="toggle-btn theme-toggle"
        onClick={toggleTheme}
        size="mini"
      >
        {theme === 'dark' ? '🌙' : '☀️'}
      </Button>
      
      <Button 
        className="toggle-btn language-toggle"
        onClick={toggleLanguage}
        size="mini"
      >
        {language === 'zh' ? '中' : 'EN'}
      </Button>
    </View>
  )
}

export default ThemeLanguageToggle