import { createContext, useContext, useEffect, useState } from 'react';
import { themeConfig, applyThemeToDOM } from '@/config/theme/theme.config';
import { businessConfig } from '@/config/business/business.config';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    if (themeConfig.allowRuntimeThemeSwitch) {
      const saved = localStorage.getItem('pos_theme_id');
      if (saved && themeConfig.themes[saved]) return saved;
    }
    return themeConfig.defaultTheme;
  });

  useEffect(() => {
    applyThemeToDOM(themeId);
    if (themeConfig.allowRuntimeThemeSwitch) {
      localStorage.setItem('pos_theme_id', themeId);
    }
  }, [themeId]);

  useEffect(() => {
    document.title = businessConfig.businessName;
  }, []);

  const currentTheme = themeConfig.themes[themeId] || themeConfig.themes.defaultLight;

  const toggleDarkMode = () => {
    setThemeId((prev) => (prev === 'dark' ? themeConfig.defaultTheme === 'dark' ? 'defaultLight' : themeConfig.defaultTheme : 'dark'));
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        setThemeId,
        currentTheme,
        availableThemes: Object.values(themeConfig.themes),
        toggleDarkMode,
        allowSwitch: themeConfig.allowRuntimeThemeSwitch,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
