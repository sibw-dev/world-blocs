import { describe, it, expect } from 'vitest';
import { computeFrameworkComparison, COMPARE_PRESETS } from '../../hooks/useFrameworkComparison';
import { findFramework } from '../frameworkUtils';

describe('useFrameworkComparison / computeFrameworkComparison', () => {
  it('COMPARE_PRESETS が有効な枠組みペア 11 件を保持する', () => {
    expect(COMPARE_PRESETS.length).toBe(11);
    for (const preset of COMPARE_PRESETS) {
      expect(findFramework(preset.a), `preset.a=${preset.a}`).not.toBeNull();
      expect(findFramework(preset.b), `preset.b=${preset.b}`).not.toBeNull();
    }
  });

  it('両方未選択時は空配列・空 mapData を返す', () => {
    const res = computeFrameworkComparison(null, null, 'ja');
    expect(res.both).toEqual([]);
    expect(res.aOnly).toEqual([]);
    expect(res.bOnly).toEqual([]);
    expect(res.mapData).toEqual({});
  });

  it('片方のみ選択時は aOnly / bOnly のみに分類される', () => {
    const g7 = findFramework('g7');
    expect(g7).not.toBeNull();
    const resA = computeFrameworkComparison(g7, null, 'ja');
    expect(resA.both.length).toBe(0);
    expect(resA.bOnly.length).toBe(0);
    expect(resA.aOnly.length).toBeGreaterThan(0);
    for (const e of resA.aOnly) {
      expect(resA.mapData[e.alpha3]).toEqual({ inFrameworkA: true, inFrameworkB: false });
    }
  });

  it('G7 × P5 の積集合・差集合および mapData フラグが正しく分類される', () => {
    const g7 = findFramework('g7');
    const p5 = findFramework('p5');
    expect(g7).not.toBeNull();
    expect(p5).not.toBeNull();

    const res = computeFrameworkComparison(g7, p5, 'en');
    const bothCodes = res.both.map((e) => e.alpha3);
    const aOnlyCodes = res.aOnly.map((e) => e.alpha3);
    const bOnlyCodes = res.bOnly.map((e) => e.alpha3);

    // USA, GBR, FRA は G7・P5 双方の正式構成員
    expect(bothCodes).toContain('USA');
    expect(bothCodes).toContain('GBR');
    expect(bothCodes).toContain('FRA');
    expect(aOnlyCodes).toContain('JPN');
    expect(bOnlyCodes).toContain('CHN');
    expect(bOnlyCodes).toContain('RUS');

    expect(res.mapData['USA']).toEqual({ inFrameworkA: true, inFrameworkB: true });
    expect(res.mapData['JPN']).toEqual({ inFrameworkA: true, inFrameworkB: false });
    expect(res.mapData['CHN']).toEqual({ inFrameworkA: false, inFrameworkB: true });

    // 英語ソート順の確認
    const bothNamesEn = res.both.map((e) => e.nameEn);
    expect(bothNamesEn).toEqual([...bothNamesEn].sort((x, y) => x.localeCompare(y, 'en')));
  });

  it('日本語ロケールでは日本語名順にソートされる', () => {
    const g7 = findFramework('g7');
    const p5 = findFramework('p5');
    const resJa = computeFrameworkComparison(g7, p5, 'ja');
    const aOnlyNamesJa = resJa.aOnly.map((e) => e.nameJa);
    expect(aOnlyNamesJa).toEqual([...aOnlyNamesJa].sort((x, y) => x.localeCompare(y, 'ja')));
  });
});
