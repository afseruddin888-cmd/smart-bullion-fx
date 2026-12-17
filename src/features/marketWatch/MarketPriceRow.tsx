import React from 'react';
import {ArrowDown, ArrowUp, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketQuote, WatchlistViewMode} from '../../types/market';

interface MarketPriceRowProps {
  quote: MarketQuote;
  isSelected: boolean;
  viewMode: WatchlistViewMode;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canRemove: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  t: TranslationDictionary;
}

export const MarketPriceRow: React.FC<MarketPriceRowProps> = ({
  quote,
  isSelected,
  viewMode,
  canMoveUp,
  canMoveDown,
  canRemove,
  onSelect,
  onMoveUp,
  onMoveDown,
  onRemove,
  t,
}) => {
  const isUp = quote.change24h >= 0;
  const sign = isUp ? '+' : '';

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
        isSelected ? 'bg-[#111c36]' : 'hover:bg-[#0c1428]'
      }`}
    >
      {/* Left: Symbol + Name + Source */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display text-xs font-bold ${
              isSelected ? 'text-[#f3c64f]' : 'text-slate-100'
            }`}
          >
            {quote.symbol}
          </span>
          <span
            className={`text-[10px] font-medium ${
              quote.dataSource === 'real' ? 'text-[#4ade80]' : quote.dataSource === 'indicative' ? 'text-[#22d3ee]' : 'text-slate-500'
            }`}
          >
            {quote.dataSource === 'real' ? 'Real' : quote.dataSource === 'indicative' ? 'Indicative · OTC' : 'Sim'}
          </span>
        </div>

        {viewMode === 'detailed' && (
          <div className="text-[11px] text-slate-400 truncate mt-0.5">{quote.name}</div>
        )}
      </div>

      {/* Reorder / Remove Quick Actions on Hover */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="hidden group-hover:flex items-center gap-0.5 shrink-0"
      >
        {canMoveUp && (
          <button
            onClick={onMoveUp}
            title={t.marketWatch.moveUp}
            aria-label={t.marketWatch.moveUp}
            className="p-1 text-slate-400 hover:text-[#f3c64f] rounded cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
        )}
        {canMoveDown && (
          <button
            onClick={onMoveDown}
            title={t.marketWatch.moveDown}
            aria-label={t.marketWatch.moveDown}
            className="p-1 text-slate-400 hover:text-[#f3c64f] rounded cursor-pointer"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
        )}
        {canRemove && (
          <button
            onClick={onRemove}
            title={t.marketWatch.removeSymbol}
            aria-label={t.marketWatch.removeSymbol}
            className="p-1 text-slate-400 hover:text-[#f87171] rounded cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Right: Last Price + Abs Change + % Change */}
      <div className="text-right font-mono tabular-nums shrink-0">
        <div className="text-xs font-semibold text-slate-100">
          {quote.price.toFixed(quote.decimals)}
        </div>
        <div
          className={`text-[11px] ${
            isUp ? 'text-[#4ade80]' : 'text-[#f87171]'
          }`}
        >
          {sign}
          {quote.change24h.toFixed(quote.decimals)} ({sign}
          {quote.changePercent24h.toFixed(2)}%)
        </div>
      </div>
    </div>
  );
};

