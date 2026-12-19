import React from 'react';
import { History } from 'lucide-react';
import type { HistoricalEntity, Language } from '../../types';
import { formatDateString } from '../../utils/date';

interface HistoricalStateBadgeProps {
  historical: HistoricalEntity;
  language: Language;
}

export const HistoricalStateBadge: React.FC<HistoricalStateBadgeProps> = ({
  historical,
  language,
}) => (
  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/40 font-semibold inline-flex items-center gap-1">
    <History className="w-3 h-3" />
    {language === 'ja' ? '歴史的国家' : 'Historical State'}
    {historical.period.end && ` (〜${formatDateString(historical.period.end, language)})`}
  </span>
);

interface CountrySuccessionBannerProps {
  historical: HistoricalEntity;
  language: Language;
}

export const CountrySuccessionBanner: React.FC<CountrySuccessionBannerProps> = ({
  historical,
  language,
}) => (
  <div className="mt-2 text-xs bg-amber-950/70 border border-amber-500/30 text-amber-200 p-2.5 rounded-xl leading-relaxed">
    {language === 'ja'
      ? `【国家継承】${historical.succession.descriptionJa}`
      : `【State Succession】${historical.succession.descriptionEn}`}
  </div>
);
