import { describe, it, expect, beforeEach } from 'vitest';
import { applyThemeToDOM, themeConfig } from '../src/config/theme/theme.config';
import { businessConfig } from '../src/config/business/business.config';
import { featuresConfig, isModuleEnabled } from '../src/config/business/features.config';

describe('Centralized Theme & Business Configuration', () => {
  beforeEach(() => {
    // Minimal DOM mock for vitest node environment
    if (typeof document === 'undefined') {
      const styleMap = new Map();
      const classes = new Set();
      global.document = {
        documentElement: {
          style: {
            setProperty: (k, v) => styleMap.set(k, v),
            getPropertyValue: (k) => styleMap.get(k) || '',
          },
          classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            contains: (c) => classes.has(c),
          },
        },
      };
    }
  });

  it('switches themes centrally via applyThemeToDOM', () => {
    const light = applyThemeToDOM('defaultLight');
    expect(light.mode).toBe('light');
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe(
      themeConfig.themes.defaultLight.colors.primary
    );
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    const dark = applyThemeToDOM('dark');
    expect(dark.mode).toBe('dark');
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe(
      themeConfig.themes.dark.colors.primary
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('exposes centralized business configuration', () => {
    expect(businessConfig.businessName).toBeTruthy();
    expect(businessConfig.currency).toBeTruthy();
  });

  it('controls module visibility via features.config.js', () => {
    expect(isModuleEnabled('pos')).toBe(featuresConfig.pos);
    expect(isModuleEnabled('multiBranch')).toBe(false);
    expect(isModuleEnabled(null)).toBe(true);
  });
});
