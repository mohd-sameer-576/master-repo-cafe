import { lightColors, darkColors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { borders } from './borders';
import { shadows } from './shadows';

/**
 * Predefined Client Themes
 * Change `activeTheme` in theme.config.js to switch the entire app look.
 */

export const themes = {
  defaultLight: {
    id: 'defaultLight',
    name: 'Default Light',
    mode: 'light',
    colors: lightColors,
    typography,
    spacing,
    borders,
    shadows,
  },

  dark: {
    id: 'dark',
    name: 'Dark Slate',
    mode: 'dark',
    colors: darkColors,
    typography,
    spacing,
    borders,
    shadows: {
      ...shadows,
      card: '0 1px 3px 0 rgb(0 0 0 / 0.35)',
      modal: '0 20px 25px -5px rgb(0 0 0 / 0.5)',
    },
  },

  minimal: {
    id: 'minimal',
    name: 'Minimal Mono',
    mode: 'light',
    colors: {
      ...lightColors,
      primary: '#18181b',
      primaryHover: '#27272a',
      accent: '#52525b',
      accentHover: '#3f3f46',
      background: '#ffffff',
      mainBackground: '#fafafa',
      activeNavBackground: '#f4f4f5',
      activeNavText: '#18181b',
      chartPrimary: '#18181b',
      chartSecondary: '#71717a',
    },
    typography: {
      ...typography,
      fontFamilyPrimary: "'DM Sans', 'Inter', sans-serif",
    },
    spacing,
    borders: {
      ...borders,
      cardRadius: '0.375rem',
      buttonRadius: '0.375rem',
      inputRadius: '0.375rem',
    },
    shadows: {
      ...shadows,
      card: 'none',
      button: 'none',
    },
  },

  premium: {
    id: 'premium',
    name: 'Premium Espresso & Gold',
    mode: 'light',
    colors: {
      ...lightColors,
      primary: '#7c2d12',
      primaryHover: '#5c1f0c',
      accent: '#d97706',
      accentHover: '#b45309',
      background: '#fdfaf6',
      mainBackground: '#faf6f0',
      sidebarBackground: '#1c1917',
      sidebarForeground: '#d6d3d1',
      activeNavBackground: '#292524',
      activeNavText: '#fbbf24',
      border: '#e7e5e4',
      chartPrimary: '#7c2d12',
      chartSecondary: '#d97706',
    },
    typography: {
      ...typography,
      fontFamilyPrimary: "'Plus Jakarta Sans', 'Inter', sans-serif",
    },
    spacing,
    borders: {
      ...borders,
      cardRadius: '1rem',
      buttonRadius: '0.625rem',
    },
    shadows,
  },
};

export default themes;
