import React, {useMemo, useState} from 'react';
import {ExternalLink} from 'lucide-react';
import type {SupportedLocale} from '../../i18n';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketCategory, MarketNewsItem} from '../../types/market';

interface MarketNewsBriefsProps {
  items: MarketNewsItem[];
  locale: SupportedLocale;
  t: TranslationDictionary;
}

export const MarketNewsBriefs: React.FC<MarketNewsBriefsProps> = ({items, locale, t}) => {
  const [filter, setFilter] = useState<'all' | MarketCategory>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((n) => n.category === filter);
  }, [items, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1b294a] pb-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-50">{t.news.title}</h2>
          <p className="text-xs text-slate-400">{t.news.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 bg-[#070d1c] p-1 rounded-md border border-[#1b294a]">
          {(
            [
              ['all', t.common.all],
              ['bullion', t.common.bullion],
              ['forex', t.common.forex],
              ['crypto', t.common.crypto],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                filter === id
                  ? 'bg-[#d4af37] text-[#040711] font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const title = locale === 'bn' ? item.titleBn : item.title;
          const summary = locale === 'bn' ? item.summaryBn : item.summary;
          const impactLabel =
            item.impact === 'high'
              ? t.news.impactHigh
              : item.impact === 'medium'
              ? t.news.impactMedium
              : t.news.impactLow;

          return (
            <article
              key={item.id}
              className="bg-[#070d1c] border border-[#1b294a] rounded-lg p-5 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="uppercase font-mono text-[#f3c64f]">
                    {item.relatedSymbol}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.impact === 'high' ? 'text-[#f87171]' : 'text-slate-300'
                    }
                  >
                    {impactLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.source}</span>
                </div>

                <h3 className="font-display text-base font-semibold text-slate-100 leading-snug">
                  {title}
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed">{summary}</p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs border-t border-[#1b294a]/60">
                <span className="font-mono text-slate-500 tabular-nums">
                  {new Date(item.publishedAt).toLocaleString()}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#f3c64f] hover:underline"
                >
                  <span>{t.marketWatch.readArticle}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-xs text-slate-400">{t.news.disclaimer}</p>
    </div>
  );
};
