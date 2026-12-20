import { themes } from './themes';
import { components } from './components';

/**
 * MASTER THEME CONFIGURATION
 * Change `defaultTheme` to: 'defaultLight' | 'dark' | 'minimal' | 'premium'
 * or customize tokens in colors.js, typography.js, spacing.js, borders.js, shadows.js.
 */
export const themeConfig = {
  defaultTheme: 'defaultLight',
  allowRuntimeThemeSwitch: true,
  themes,
  components,
};

/**
 * Injects all theme tokens as CSS custom properties onto document.documentElement.
 */
export function applyThemeToDOM(themeId = themeConfig.defaultTheme) {
  const theme = themes[themeId] || themes.defaultLight;
  const root = document.documentElement;

  const { colors, typography, spacing, borders, shadows } = theme;

  const vars = {
    '--color-primary': colors.primary,
    '--color-primary-hover': colors.primaryHover,
    '--color-primary-foreground': colors.primaryForeground,
    '--color-secondary': colors.secondary,
    '--color-secondary-hover': colors.secondaryHover,
    '--color-secondary-foreground': colors.secondaryForeground,
    '--color-accent': colors.accent,
    '--color-accent-hover': colors.accentHover,
    '--color-accent-foreground': colors.accentForeground,

    '--color-background': colors.background,
    '--color-main-background': colors.mainBackground,
    '--color-sidebar-background': colors.sidebarBackground,
    '--color-sidebar-foreground': colors.sidebarForeground,
    '--color-header-background': colors.headerBackground,
    '--color-header-foreground': colors.headerForeground,
    '--color-card-background': colors.cardBackground,
    '--color-card-foreground': colors.cardForeground,
    '--color-modal-background': colors.modalBackground,
    '--color-dropdown-background': colors.dropdownBackground,

    '--color-text-primary': colors.textPrimary,
    '--color-text-secondary': colors.textSecondary,
    '--color-text-muted': colors.textMuted,

    '--color-border': colors.border,
    '--color-input-background': colors.inputBackground,
    '--color-input-border': colors.inputBorder,
    '--color-input-focus-border': colors.inputFocusBorder,

    '--color-hover': colors.hoverBackground,
    '--color-active-nav-bg': colors.activeNavBackground,
    '--color-active-nav-text': colors.activeNavText,

    '--color-success': colors.success,
    '--color-success-bg': colors.successBackground,
    '--color-success-fg': colors.successForeground,
    '--color-warning': colors.warning,
    '--color-warning-bg': colors.warningBackground,
    '--color-warning-fg': colors.warningForeground,
    '--color-error': colors.error,
    '--color-error-bg': colors.errorBackground,
    '--color-error-fg': colors.errorForeground,
    '--color-info': colors.info,
    '--color-info-bg': colors.infoBackground,
    '--color-info-fg': colors.infoForeground,

    '--color-table-header-bg': colors.tableHeaderBackground,
    '--color-table-header-text': colors.tableHeaderText,
    '--color-table-row-hover': colors.tableRowHover,
    '--color-table-border': colors.tableBorder,

    '--color-chart-primary': colors.chartPrimary,
    '--color-chart-secondary': colors.chartSecondary,
    '--color-chart-tertiary': colors.chartTertiary,
    '--color-chart-quaternary': colors.chartQuaternary,
    '--color-chart-grid': colors.chartGrid,

    '--font-family-primary': typography.fontFamilyPrimary,
    '--font-family-secondary': typography.fontFamilySecondary,
    '--font-family-mono': typography.fontFamilyMono,

    '--spacing-page': spacing.pagePadding,
    '--spacing-card': spacing.cardPadding,
    '--spacing-section': spacing.sectionSpacing,
    '--spacing-gap': spacing.componentGap,
    '--sidebar-width': spacing.sidebarWidth,
    '--sidebar-collapsed-width': spacing.sidebarCollapsedWidth,
    '--header-height': spacing.headerHeight,

    '--radius-sm': borders.radius.sm,
    '--radius-md': borders.radius.md,
    '--radius-lg': borders.radius.lg,
    '--radius-card': borders.cardRadius,
    '--radius-button': borders.buttonRadius,
    '--radius-input': borders.inputRadius,
    '--radius-modal': borders.modalRadius,
    '--radius-badge': borders.badgeRadius,

    '--shadow-card': shadows.card,
    '--shadow-card-hover': shadows.cardHover,
    '--shadow-dropdown': shadows.dropdown,
    '--shadow-modal': shadows.modal,
    '--shadow-sidebar': shadows.sidebar,
    '--shadow-button': shadows.button,
  };

  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  return theme;
}

export default themeConfig;
