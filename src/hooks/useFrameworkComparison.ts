import { useState, useMemo } from 'react';
import type { Framework, Language } from '../types';
import { getEntity, type BaseEntity } from '../data/countries';
import type { CountryMapData } from '../components/WorldMap';
import { findFramework, getFrameworkFullMemberCodes } from '../utils/frameworkUtils';

export type IntersectionFilter = 'all' | 'both' | 'a_only' | 'b_only';

export interface ComparePreset {
  title: string;
  a: string;
  b: string;
}

export const COMPARE_PRESETS: readonly ComparePreset[] = [
  { title: 'WAICO × Pax Silica', a: 'waico', b: 'pax_silica' },
  { title: 'CIS × GUAM', a: 'cis', b: 'guam' },
  { title: 'CIS × EAEU', a: 'cis', b: 'eaeu' },
  { title: 'EU × NATO', a: 'eu', b: 'nato' },
  { title: 'NATO × OSCE', a: 'nato', b: 'osce' },
  { title: 'EU × EEA', a: 'eu', b: 'eea' },
  { title: 'P5 × G7', a: 'p5', b: 'g7' },
  { title: 'OECD × BRICS', a: 'oecd', b: 'brics' },
  { title: 'CPTPP × RCEP', a: 'cptpp', b: 'rcep' },
  { title: 'G7 × BRICS', a: 'g7', b: 'brics' },
  { title: 'NPT × TPNW', a: 'npt', b: 'tpnw' },
];

export interface FrameworkComparisonResult {
  both: BaseEntity[];
  aOnly: BaseEntity[];
  bOnly: BaseEntity[];
  mapData: Record<string, CountryMapData>;
}

/**
 * 2つの枠組みの正式構成員について積集合（both）・差集合（aOnly / bOnly）と地図データを算出
 */
export function computeFrameworkComparison(
  frameworkA: Framework | null,
  frameworkB: Framework | null,
  language: Language
): FrameworkComparisonResult {
  const validMembersA = frameworkA ? getFrameworkFullMemberCodes(frameworkA) : new Set<string>();
  const validMembersB = frameworkB ? getFrameworkFullMemberCodes(frameworkB) : new Set<string>();

  const both: BaseEntity[] = [];
  const aOnly: BaseEntity[] = [];
  const bOnly: BaseEntity[] = [];

  const allCountryCodes = new Set([...validMembersA, ...validMembersB]);

  allCountryCodes.forEach((code) => {
    const inA = validMembersA.has(code);
    const inB = validMembersB.has(code);
    const entity = getEntity(code);
    if (!entity) return;

    if (inA && inB) {
      both.push(entity);
    } else if (inA) {
      aOnly.push(entity);
    } else if (inB) {
      bOnly.push(entity);
    }
  });

  const compareFn =
    language === 'en'
      ? (x: BaseEntity, y: BaseEntity) => x.nameEn.localeCompare(y.nameEn, 'en')
      : (x: BaseEntity, y: BaseEntity) => x.nameJa.localeCompare(y.nameJa, 'ja');

  both.sort(compareFn);
  aOnly.sort(compareFn);
  bOnly.sort(compareFn);

  const mapData: Record<string, CountryMapData> = {};
  both.forEach((c) => {
    mapData[c.alpha3] = { inFrameworkA: true, inFrameworkB: true };
  });
  aOnly.forEach((c) => {
    mapData[c.alpha3] = { inFrameworkA: true, inFrameworkB: false };
  });
  bOnly.forEach((c) => {
    mapData[c.alpha3] = { inFrameworkA: false, inFrameworkB: true };
  });

  return { both, aOnly, bOnly, mapData };
}

interface UseFrameworkComparisonOptions {
  propFrameworkAId?: string;
  propFrameworkBId?: string;
  onCompareChange?: (frameworkAId: string, frameworkBId: string) => void;
  language: Language;
}

export function useFrameworkComparison({
  propFrameworkAId,
  propFrameworkBId,
  onCompareChange,
  language,
}: UseFrameworkComparisonOptions) {
  const [internalAId, setInternalAId] = useState<string>('');
  const [internalBId, setInternalBId] = useState<string>('');
  const [filterIntersection, setFilterIntersection] = useState<IntersectionFilter>('all');

  const activeAId = propFrameworkAId !== undefined ? propFrameworkAId : internalAId;
  const activeBId = propFrameworkBId !== undefined ? propFrameworkBId : internalBId;

  const handleSelectFrameworkA = (newA: string) => {
    setInternalAId(newA);
    onCompareChange?.(newA, activeBId);
  };

  const handleSelectFrameworkB = (newB: string) => {
    setInternalBId(newB);
    onCompareChange?.(activeAId, newB);
  };

  const handleSelectPreset = (newA: string, newB: string) => {
    setInternalAId(newA);
    setInternalBId(newB);
    onCompareChange?.(newA, newB);
  };

  const frameworkA = useMemo(
    () => (activeAId ? findFramework(activeAId) : null),
    [activeAId]
  );
  const frameworkB = useMemo(
    () => (activeBId ? findFramework(activeBId) : null),
    [activeBId]
  );

  const { both, aOnly, bOnly, mapData } = useMemo(
    () => computeFrameworkComparison(frameworkA, frameworkB, language),
    [frameworkA, frameworkB, language]
  );

  return {
    activeAId,
    activeBId,
    frameworkA,
    frameworkB,
    filterIntersection,
    setFilterIntersection,
    handleSelectFrameworkA,
    handleSelectFrameworkB,
    handleSelectPreset,
    comparisonResults: { both, aOnly, bOnly },
    mapData,
  };
}
