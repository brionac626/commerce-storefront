import { describe, expect, it } from 'vitest';
import { ALL_BRAND_PRESETS, resolveBrandConfig } from './brand';

describe('resolveBrandConfig', () => {
  it('defaults to Atelier Nord for unset or unknown presets', () => {
    expect(resolveBrandConfig(undefined).id).toBe('default');
    expect(resolveBrandConfig('').id).toBe('default');
    expect(resolveBrandConfig('unknown-preset').name).toBe('Atelier Nord');
    expect(resolveBrandConfig('atelier-nord').dataBrand).toBe('default');
  });

  it('resolves terracotta / kanso presets to Kanso Craft', () => {
    for (const alias of ['terracotta', 'TERRACOTTA', 'kanso', 'kanso-craft']) {
      const cfg = resolveBrandConfig(alias);
      expect(cfg.id).toBe('terracotta');
      expect(cfg.dataBrand).toBe('terracotta');
      expect(cfg.name).toContain('Kanso Craft');
      expect(cfg.hero.imageSrc).toBe('/images/hero-kanso.jpg');
    }
  });

  it('keeps both presets distinct across name, hero image, and accent color', () => {
    expect(ALL_BRAND_PRESETS).toEqual(['default', 'terracotta']);
    const a = resolveBrandConfig('default');
    const b = resolveBrandConfig('terracotta');
    expect(a.name).not.toBe(b.name);
    expect(a.hero.imageSrc).not.toBe(b.hero.imageSrc);
    expect(a.accentHex).not.toBe(b.accentHex);
  });
});
