import React from 'react';
import { Users, DollarSign, TrendingUp, Sparkles, Landmark } from 'lucide-react';
import { COUNTRY_STATS, formatStatValue, INCOME_LEVEL_CONFIG } from '../../data/countryStats';
import { useLanguage } from '../../context/LanguageContext';

interface CountryStatsGridProps {
  countryAlpha3: string;
}

export const CountryStatsGrid: React.FC<CountryStatsGridProps> = ({ countryAlpha3 }) => {
  const { t, language } = useLanguage();
  const stats = COUNTRY_STATS[countryAlpha3];
  if (!stats) return null;

  return (
    <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/50 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('modalKeyStatsTitle')}
        </div>
        {stats.incomeLevel && INCOME_LEVEL_CONFIG[stats.incomeLevel] && (
          <span
            className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs inline-flex items-center gap-1"
            style={{ backgroundColor: INCOME_LEVEL_CONFIG[stats.incomeLevel].color }}
          >
            <Landmark className="w-2.5 h-2.5" />
            <span>
              {language === 'ja'
                ? `世銀: ${INCOME_LEVEL_CONFIG[stats.incomeLevel].nameJa} (${stats.incomeLevel})`
                : `WB: ${INCOME_LEVEL_CONFIG[stats.incomeLevel].nameEn} (${stats.incomeLevel})`}
            </span>
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <Users className="w-3 h-3 text-emerald-500 shrink-0" />
            {t('statsTabPopulation')}
          </div>
          <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
            {formatStatValue('population', stats.population, language)}
          </div>
        </div>
        <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <DollarSign className="w-3 h-3 text-blue-500 shrink-0" />
            {t('statsTabGdp')}
          </div>
          <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
            {formatStatValue('gdp', stats.gdp, language)}
          </div>
        </div>
        <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <TrendingUp className="w-3 h-3 text-indigo-500 shrink-0" />
            {t('statsTabGdpPerCapita')}
          </div>
          <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
            {formatStatValue('gdp_per_capita', stats.gdpPerCapita, language)}
          </div>
        </div>
        <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <Sparkles className="w-3 h-3 text-purple-500 shrink-0" />
            {t('statsTabGenderGap')}
          </div>
          <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1 flex items-baseline gap-1">
            {stats.genderGapScore !== undefined ? (
              <>
                <span>{formatStatValue('gender_gap', stats.genderGapScore, language)}</span>
                {stats.genderGapRank && (
                  <span className="text-[11px] font-normal text-purple-600 dark:text-purple-400 font-mono">
                    (#{stats.genderGapRank})
                  </span>
                )}
              </>
            ) : (
              <span className="text-slate-400 text-xs font-normal">
                {t('modalStatNotApplicable')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
