import { describe, it, expect } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import { COUNTRIES } from '../../data/countriesData';
import { HISTORICAL_ENTITIES } from '../../data/historicalEntities';
import { STAT_INDICATORS } from '../../data/countryStats';
import {
  FRAMEWORK_METAS,
  ENTITY_NAME_JA,
  STAT_INDICATOR_LABELS,
  resolveDynamicOgp,
} from '../../../functions/ogpMeta';

describe('OGP Metadata Sync Guard (functions/ogpMeta.ts)', () => {
  it('FRAMEWORK_METAS が FRAMEWORKS 全件と完全一致する', () => {
    expect(FRAMEWORK_METAS.length).toBe(FRAMEWORKS.length);

    const metaById = new Map(FRAMEWORK_METAS.map((m) => [m.id, m]));
    for (const fw of FRAMEWORKS) {
      const meta = metaById.get(fw.id);
      expect(meta, `ogpMeta.ts に枠組み id="${fw.id}" が不足しています`).toBeDefined();
      expect(meta?.acronym, `acronym 不一致: ${fw.id}`).toBe(fw.acronym);
      expect(meta?.nameJa, `nameJa 不一致: ${fw.id}`).toBe(fw.nameJa);
      expect(meta?.aliases, `aliases 不一致: ${fw.id}`).toEqual(fw.aliases ?? []);
    }
  });

  it('COUNTRIES および HISTORICAL_ENTITIES 全件が ENTITY_NAME_JA と一致する', () => {
    for (const c of COUNTRIES) {
      expect(ENTITY_NAME_JA[c.alpha3], `COUNTRIES alpha3="${c.alpha3}" が不足`).toBe(c.nameJa);
    }
    for (const h of HISTORICAL_ENTITIES) {
      expect(ENTITY_NAME_JA[h.alpha3], `HISTORICAL_ENTITIES alpha3="${h.alpha3}" が不足`).toBe(
        h.nameJa
      );
    }
  });

  it('STAT_INDICATORS 全指標IDが STAT_INDICATOR_LABELS に存在する', () => {
    for (const id of Object.keys(STAT_INDICATORS)) {
      expect(STAT_INDICATOR_LABELS[id], `指標 id="${id}" が不足`).toBeDefined();
    }
  });

  it('resolveDynamicOgp が代表URLで動的メタデータを生成する', () => {
    const nato = resolveDynamicOgp(new URL('https://blocs.sibw.dev/NATO'));
    expect(nato.isDefault).toBe(false);
    expect(nato.title).toContain('NATO');

    const compare = resolveDynamicOgp(new URL('https://blocs.sibw.dev/compare?a=nato&b=eu'));
    expect(compare.isDefault).toBe(false);
    expect(compare.title).toContain('NATO');
    expect(compare.title).toContain('EU');

    const stats = resolveDynamicOgp(new URL('https://blocs.sibw.dev/stats?indicator=income_level'));
    expect(stats.isDefault).toBe(false);
    expect(stats.title).toContain('所得水準');

    const country = resolveDynamicOgp(new URL('https://blocs.sibw.dev/?country=JPN'));
    expect(country.isDefault).toBe(false);
    expect(country.title).toContain('日本');
  });
});
