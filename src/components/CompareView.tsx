import React from 'react';
import type { Country } from '../types';
import { FRAMEWORKS } from '../data/frameworks';
import { WorldMap } from './WorldMap';
import { FrameworkCombobox } from './FrameworkCombobox';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedName } from '../utils/i18nUtils';
import { COMPARE_PRESETS, useFrameworkComparison } from '../hooks/useFrameworkComparison';

interface CompareViewProps {
  onSelectCountry: (country: Country) => void;
  selectedCountryAlpha3?: string | null;
  frameworkAId?: string;
  frameworkBId?: string;
  onCompareChange?: (frameworkAId: string, frameworkBId: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  onSelectCountry,
  selectedCountryAlpha3,
  frameworkAId: propFrameworkAId,
  frameworkBId: propFrameworkBId,
  onCompareChange,
}) => {
  const { t, language } = useLanguage();
  const {
    activeAId,
    activeBId,
    frameworkA,
    frameworkB,
    filterIntersection,
    setFilterIntersection,
    handleSelectFrameworkA,
    handleSelectFrameworkB,
    handleSelectPreset,
    comparisonResults,
    mapData,
  } = useFrameworkComparison({
    propFrameworkAId,
    propFrameworkBId,
    onCompareChange,
    language,
  });

  return (
    <div className="space-y-6">
      {/* プリセットボタン */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {t('compareFeaturedPresets')}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-11 gap-2">
          {COMPARE_PRESETS.map((p) => (
            <button
              key={p.title}
              onClick={() => handleSelectPreset(p.a, p.b)}
              className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                activeAId === p.a && activeBId === p.b
                  ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-500 text-purple-900 dark:text-purple-200 shadow-sm font-bold'
                  : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-purple-300 text-slate-700 dark:text-slate-300 font-semibold'
              }`}
            >
              <div className="text-xs sm:text-xs whitespace-nowrap overflow-hidden text-ellipsis">{p.title}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 枠組み選択セレクター */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 枠組みA */}
        <div className="p-4 rounded-2xl bg-blue-500/10 border-2 border-blue-500/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-blue-600"></span>
            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
              {t('compareFrameworkALabel')}
            </span>
          </div>
          <FrameworkCombobox
            frameworks={FRAMEWORKS}
            selectedFramework={frameworkA}
            onSelect={(f) => handleSelectFrameworkA(f?.id || '')}
            variant="blue"
            placeholder={t('compareSelectPlaceholder') as string}
          />
          {frameworkA ? (
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-1">
              {frameworkA.description}
            </div>
          ) : (
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-2 italic">
              {t('compareSelectAPrompt')}
            </div>
          )}
        </div>

        {/* 枠組みB */}
        <div className="p-4 rounded-2xl bg-red-500/10 border-2 border-red-500/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-red-600"></span>
            <span className="text-xs font-bold text-red-700 dark:text-red-300 uppercase tracking-wide">
              {t('compareFrameworkBLabel')}
            </span>
          </div>
          <FrameworkCombobox
            frameworks={FRAMEWORKS}
            selectedFramework={frameworkB}
            onSelect={(f) => handleSelectFrameworkB(f?.id || '')}
            variant="red"
            placeholder={t('compareSelectPlaceholder') as string}
          />
          {frameworkB ? (
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-1">
              {frameworkB.description}
            </div>
          ) : (
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-2 italic">
              {t('compareSelectBPrompt')}
            </div>
          )}
        </div>
      </div>

      {/* ベン図風サマリーカード */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Aのみ */}
        <div
          onClick={() => setFilterIntersection(filterIntersection === 'a_only' ? 'all' : 'a_only')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterIntersection === 'a_only'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">
              {frameworkA ? `${frameworkA.acronym} ${t('compareAOnlyCount')}` : t('compareAOnlyDefault')}
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          </div>
          <div className="text-3xl font-black font-mono tabular-nums mt-2">
            {frameworkA ? comparisonResults.aOnly.length : 0}
            <span className="text-sm font-normal ml-1">{t('countriesSuffix')}</span>
          </div>
          <div className="text-xs opacity-75 mt-1 truncate">
            {frameworkA
              ? (comparisonResults.aOnly.map((c) => getLocalizedName(c, language)).join(', ') || t('compareNone'))
              : '-'}
          </div>
        </div>

        {/* 両方に参加（積集合） */}
        <div
          onClick={() => setFilterIntersection(filterIntersection === 'both' ? 'all' : 'both')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterIntersection === 'both'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 hover:border-purple-500'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              ★ {t('compareBothLabel')}
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          </div>
          <div className="text-3xl font-black font-mono tabular-nums mt-2 text-purple-900 dark:text-purple-100">
            {frameworkA && frameworkB ? comparisonResults.both.length : 0}
            <span className="text-sm font-normal ml-1">{t('countriesSuffix')}</span>
          </div>
          <div className="text-xs text-purple-600 dark:text-purple-300 mt-1 truncate">
            {frameworkA && frameworkB
              ? (comparisonResults.both.map((c) => getLocalizedName(c, language)).join(', ') || t('compareNoMatch'))
              : '-'}
          </div>
        </div>

        {/* Bのみ */}
        <div
          onClick={() => setFilterIntersection(filterIntersection === 'b_only' ? 'all' : 'b_only')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterIntersection === 'b_only'
              ? 'bg-red-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-red-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">
              {frameworkB ? `${frameworkB.acronym} ${t('compareBOnlyCount')}` : t('compareBOnlyDefault')}
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
          </div>
          <div className="text-3xl font-black font-mono tabular-nums mt-2">
            {frameworkB ? comparisonResults.bOnly.length : 0}
            <span className="text-sm font-normal ml-1">{t('countriesSuffix')}</span>
          </div>
          <div className="text-xs opacity-75 mt-1 truncate">
            {frameworkB
              ? (comparisonResults.bOnly.map((c) => getLocalizedName(c, language)).join(', ') || t('compareNone'))
              : '-'}
          </div>
        </div>
      </div>

      {/* 世界地図（掛け合わせオーバーレイ） */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#8b5cf6]"></span>
              {t('compareBothLegend')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#3b82f6]"></span>
              {frameworkA ? `${frameworkA.acronym} ${t('compareOnlySuffix')}` : t('compareAOnlyDefault')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#ef4444]"></span>
              {frameworkB ? `${frameworkB.acronym} ${t('compareOnlySuffix')}` : t('compareBOnlyDefault')}
            </span>
          </div>
          <div>{t('mapClickTip')}</div>
        </div>

        <WorldMap
          countryDataMap={mapData}
          mode="compare"
          colorA="#3b82f6"
          colorB="#ef4444"
          colorBoth="#8b5cf6"
          labelA={frameworkA?.acronym || t('compareFrameworkAShort')}
          labelB={frameworkB?.acronym || t('compareFrameworkBShort')}
          hasFrameworkSelected={Boolean(frameworkA || frameworkB)}
          onSelectCountry={onSelectCountry}
          selectedCountryAlpha3={selectedCountryAlpha3}
        />
      </div>

      {/* 比較国一覧タグクラウド */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center justify-between">
          <span>{t('compareBreakdownTitle')}</span>
          {filterIntersection !== 'all' && (
            <button
              onClick={() => setFilterIntersection('all')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              {t('compareClearFilter')}
            </button>
          )}
        </h3>

        {!frameworkA && !frameworkB && (
          <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs italic">
            {t('compareSelectHint')}
          </div>
        )}

        {(filterIntersection === 'all' || filterIntersection === 'both') && frameworkA && frameworkB && comparisonResults.both.length > 0 && (
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
            <div className="text-xs font-bold tabular-nums text-purple-800 dark:text-purple-300 mb-2">
              ★ {language === 'ja'
                ? `${frameworkA.acronym} と ${frameworkB.acronym} の両方に参加している国（${comparisonResults.both.length}カ国）`
                : `Countries in both ${frameworkA.acronym} and ${frameworkB.acronym} (${comparisonResults.both.length} countries)`}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comparisonResults.both.map((c) => (
                <button
                  key={c.alpha3}
                  onClick={() => onSelectCountry(c as Country)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-700 text-xs font-semibold hover:border-purple-500 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{c.flagEmoji || '🌐'}</span>
                  <span>{getLocalizedName(c, language)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {(filterIntersection === 'all' || filterIntersection === 'a_only') && frameworkA && comparisonResults.aOnly.length > 0 && (
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <div className="text-xs font-bold tabular-nums text-blue-800 dark:text-blue-300 mb-2">
              {language === 'ja'
                ? `${frameworkA.acronym} のみに参加している国（${comparisonResults.aOnly.length}カ国）`
                : `Countries in ${frameworkA.acronym} only (${comparisonResults.aOnly.length} countries)`}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comparisonResults.aOnly.map((c) => (
                <button
                  key={c.alpha3}
                  onClick={() => onSelectCountry(c as Country)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 text-xs font-semibold hover:border-blue-500 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{c.flagEmoji || '🌐'}</span>
                  <span>{getLocalizedName(c, language)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {(filterIntersection === 'all' || filterIntersection === 'b_only') && frameworkB && comparisonResults.bOnly.length > 0 && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
            <div className="text-xs font-bold tabular-nums text-red-800 dark:text-red-300 mb-2">
              {language === 'ja'
                ? `${frameworkB.acronym} のみに参加している国（${comparisonResults.bOnly.length}カ国）`
                : `Countries in ${frameworkB.acronym} only (${comparisonResults.bOnly.length} countries)`}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comparisonResults.bOnly.map((c) => (
                <button
                  key={c.alpha3}
                  onClick={() => onSelectCountry(c as Country)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-red-200 dark:border-red-700 text-xs font-semibold hover:border-red-500 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{c.flagEmoji || '🌐'}</span>
                  <span>{getLocalizedName(c, language)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
