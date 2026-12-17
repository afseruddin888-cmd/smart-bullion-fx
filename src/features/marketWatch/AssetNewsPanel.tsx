import React, {useMemo} from 'react';
import {ExternalLink} from 'lucide-react';
import type {SupportedLocale} from '../../i18n';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketNewsItem} from '../../types/market';

interface AssetNewsPanelProps {
  items: MarketNewsItem[];
  activeSymbol?: string;
  locale: SupportedLocale;
  compact?: boolean;
  t: TranslationDictionary;
}

export const AssetNewsPanel: React.FC<AssetNewsPanelProps> = ({
  items,
  activeSymbol,
  locale,
  compact = false,
  t,
}) => {
  const sortedItems = useMemo(() => {
    if (!activeSymbol) return items;
    const exact = items.filter((i) => i.relatedSymbol === activeSymbol);
    const others = items.filter((i) => i.relatedSymbol !== activeSymbol);
    return [...exact, ...others].slice(0, compact ? 4 : 12);
  }, [items, activeSymbol, compact]);

  return (
    <div className="p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-xs font-bold text-slate-200">
          {t.marketWatch.assetNews}
        </h4>
      </div>

      {sortedItems.length === 0 ? (
        <div className="text-xs text-slate-500">{t.common.noData}</div>
      ) : (
        <div className="divide-y divide-[#1b294a]/60">
          {sortedItems.map((item) => {
            const title = locale === 'bn' ? item.titleBn : item.title;
            const timeLabel = new Date(item.publishedAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="font-mono text-[#f3c64f]">{item.relatedSymbol}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.source}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{timeLabel}</span>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-2 text-xs font-medium text-slate-100 hover:text-[#f3c64f] leading-snug"
                >
                  <span>{title}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#f3c64f] shrink-0 mt-0.5" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
