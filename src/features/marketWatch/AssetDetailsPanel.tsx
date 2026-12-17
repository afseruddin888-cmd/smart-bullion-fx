import React from 'react';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketQuote} from '../../types/market';

interface AssetDetailsPanelProps {
  quote: MarketQuote | undefined;
  t: TranslationDictionary;
}

function RangeBar({
  label,
  low,
  high,
  current,
  decimals,
}: {
  label: string;
  low: number;
  high: number;
  current: number;
  decimals: number;
}) {
  const span = high - low;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((current - low) / span) * 100)) : 50;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-slate-300">{pct.toFixed(0)}%</span>
      </div>
      <div className="relative h-1.5 rounded-full bg-[#111c36] overflow-visible">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#d4af37]/50"
          style={{width: `${pct}%`}}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#f3c64f] border border-[#040711]"
          style={{left: `${pct}%`}}
        />
      </div>
      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-slate-300">
        <span>{low.toFixed(decimals)}</span>
        <span>{high.toFixed(decimals)}</span>
      </div>
    </div>
  );
}

export const AssetDetailsPanel: React.FC<AssetDetailsPanelProps> = ({quote, t}) => {
  if (!quote) {
    return (
      <div className="p-4 text-xs text-slate-400 border-b border-[#1b294a]">
        {t.common.loading}
      </div>
    );
  }

  const isUp = quote.change24h >= 0;
  const sign = isUp ? '+' : '';

  return (
    <div className="p-3.5 border-b border-[#1b294a] space-y-4">
      {/* Header: Symbol, Name, Market Open/Closed Status */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-base font-bold text-[#f3c64f]">
              {quote.symbol}
            </h3>
            <span className="text-[11px] text-slate-400">
              Â· {quote.marketStatus === 'open' ? t.marketWatch.details.marketOpen : t.marketWatch.details.marketClosed}
            </span>
          </div>
          <p className="text-xs text-slate-300 truncate">{quote.name}</p>
        </div>

        <span
          className={`text-[11px] font-medium shrink-0 ${
            quote.dataSource === 'real' ? 'text-[#4ade80]' : quote.dataSource === 'indicative' ? 'text-[#22d3ee]' : 'text-[#f3c64f]'
          }`}
        >
          {quote.dataSource === 'real' ? t.common.realMarketData : quote.dataSource === 'indicative' ? 'Indicative · OTC' : 'Simulated'}
        </span>
      </div>

      {/* Large Current Price + Change */}
      <div>
        <div className="font-mono text-2xl font-bold tabular-nums text-slate-50">
          {quote.price.toFixed(quote.decimals)}
        </div>
        <div
          className={`font-mono text-xs tabular-nums font-semibold mt-0.5 ${
            isUp ? 'text-[#4ade80]' : 'text-[#f87171]'
          }`}
        >
          {sign}
          {quote.change24h.toFixed(quote.decimals)} ({sign}
          {quote.changePercent24h.toFixed(2)}%)
        </div>
        {quote.dataSource === 'simulated' && (
          <div className="text-[11px] text-slate-400 mt-1">
            {t.marketWatch.details.simulatedQuoteNote}
          </div>
        )}
      </div>

      {/* Bid / Ask / Daily High & Low / 52W / Volume Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs pt-2 border-t border-[#1b294a]/70">
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.bid}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.bid.toFixed(quote.decimals)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.ask}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.ask.toFixed(quote.decimals)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.dailyLow}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.low24h.toFixed(quote.decimals)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.dailyHigh}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.high24h.toFixed(quote.decimals)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.week52Low}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.low52w !== null ? quote.low52w.toFixed(quote.decimals) : 'â€”'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">{t.marketWatch.details.week52High}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.high52w !== null ? quote.high52w.toFixed(quote.decimals) : 'â€”'}
          </span>
        </div>
        <div className="col-span-2 flex justify-between pt-1 border-t border-[#1b294a]/50">
          <span className="text-slate-400">{t.marketWatch.details.volume24h}</span>
          <span className="font-mono tabular-nums text-slate-100">
            {quote.volume24h !== null
              ? quote.volume24h.toLocaleString(undefined, {maximumFractionDigits: 2})
              : t.marketWatch.details.unavailableVol}
          </span>
        </div>
      </div>

      {/* Price Range Visualizations */}
      <div className="space-y-3 pt-2 border-t border-[#1b294a]/70">
        <RangeBar
          label={t.marketWatch.details.dailyRange}
          low={quote.low24h}
          high={quote.high24h}
          current={quote.price}
          decimals={quote.decimals}
        />

        {quote.low52w !== null && quote.high52w !== null ? (
          <RangeBar
            label={t.marketWatch.details.week52Range}
            low={quote.low52w}
            high={quote.high52w}
            current={quote.price}
            decimals={quote.decimals}
          />
        ) : (
          <div className="space-y-1">
            <div className="text-[11px] text-slate-400">
              {t.marketWatch.details.week52Range}
            </div>
            <div className="text-[11px] text-slate-500">
              {t.marketWatch.details.unavailable52w}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

