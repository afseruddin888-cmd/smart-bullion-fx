import React from 'react';
import {ArrowUpRight} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketQuote} from '../../types/market';

interface PlatformOverviewProps {
  quotes: MarketQuote[];
  onOpenSymbolChart: (symbol: string) => void;
  t: TranslationDictionary;
}

export const PlatformOverview: React.FC<PlatformOverviewProps> = ({
  quotes,
  onOpenSymbolChart,
  t,
}) => {
  const principles = [
    t.dashboard.principleFree,
    t.dashboard.principleNoRealMoney,
    t.dashboard.principleTransparentData,
    t.dashboard.principleCommunity,
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="bg-[#070d1c] border border-[#1b294a] rounded-lg p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <h1
            className="font-display text-2xl md:text-3xl font-bold text-slate-50 tracking-tight"
            style={{textWrap: 'balance'}}
          >
            {t.dashboard.heroTitle}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">{t.dashboard.heroSubtitle}</p>
        </div>

        <button
          onClick={() => onOpenSymbolChart('XAUUSD')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 self-start lg:self-center cursor-pointer"
        >
          <span>{t.dashboard.openTerminal}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </section>

      {/* Market Watchlist Snapshot Grid */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-100">
          {t.dashboard.marketSnapshot}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quotes.map((q) => {
            const isUp = q.changePercent24h >= 0;
            return (
              <button
                key={q.symbol}
                onClick={() => onOpenSymbolChart(q.symbol)}
                className="text-left bg-[#070d1c] border border-[#1b294a] hover:border-[#d4af37]/70 rounded-lg p-4 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display text-sm font-bold text-[#f3c64f]">{q.symbol}</span>
                  <span className="text-[11px] text-slate-400">
                    {q.dataSource === 'real' ? 'Real' : q.dataSource === 'indicative' ? 'Indicative · OTC' : 'Simulated'}
                  </span>
                </div>
                <div className="font-mono text-lg font-bold tabular-nums text-slate-50">
                  {q.price.toFixed(q.decimals)}
                </div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate">{q.name}</span>
                  <span
                    className={`font-mono tabular-nums font-medium ${
                      isUp ? 'text-[#4ade80]' : 'text-[#f87171]'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {q.changePercent24h.toFixed(2)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Principles & Active Phase */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            {t.dashboard.principlesTitle}
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {principles.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#f3c64f] mt-0.5">0{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            {t.dashboard.roadmapTitle}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{t.dashboard.roadmapDesc}</p>
          <p className="text-xs text-slate-400 pt-2 border-t border-[#1b294a]">
            {t.common.futureLanguagesNote}
          </p>
        </div>
      </section>
    </div>
  );
};

