import React, {useMemo, useState} from 'react';
import {Info, Plus, Search, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {MarketInstrument, MarketQuote} from '../../types/market';

interface SymbolSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSymbol: string;
  quotes: MarketQuote[];
  catalog: MarketInstrument[];
  onSelectSymbol: (symbol: string) => void;
  onAddSymbol: (symbol: string) => void;
  t: TranslationDictionary;
}

export const SymbolSelectorModal: React.FC<SymbolSelectorModalProps> = ({
  isOpen,
  onClose,
  activeSymbol,
  quotes,
  catalog,
  onSelectSymbol,
  onAddSymbol,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [inspectedSymbol, setInspectedSymbol] = useState<string>(activeSymbol);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      if (!q) return true;
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [quotes, search]);

  const inspectedQuote = useMemo(
    () => quotes.find((q) => q.symbol === inspectedSymbol) ?? quotes.find((q) => q.symbol === activeSymbol),
    [quotes, inspectedSymbol, activeSymbol]
  );

  if (!isOpen) return null;

  const handleAdd = (sym: string) => {
    const clean = sym.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) return;
    onAddSymbol(clean);
    onSelectSymbol(clean);
    setCustomInput('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between gap-4">
          <h3 className="font-display text-sm font-bold text-slate-100">
            {t.toolbar.symbolSearch}
          </h3>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Add Symbol Bar */}
        <div className="p-4 border-b border-[#1b294a] flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.toolbar.symbolSearch}
              autoFocus
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#040711] border border-[#1b294a] rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdd(customInput);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={t.toolbar.addSymbolPlaceholder}
              className="w-44 px-3 py-2 text-xs font-mono uppercase bg-[#040711] border border-[#1b294a] rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d4af37]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-md bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.toolbar.addSymbol}</span>
            </button>
          </form>
        </div>

        {/* Body: List + Instrument Info */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          <div className="md:col-span-2 overflow-y-auto divide-y divide-[#1b294a]/60 border-b md:border-b-0 md:border-r border-[#1b294a]">
            {filteredQuotes.map((q) => {
              const isSelected = q.symbol === activeSymbol;
              const isUp = q.changePercent24h >= 0;
              return (
                <div
                  key={q.symbol}
                  onMouseEnter={() => setInspectedSymbol(q.symbol)}
                  onClick={() => {
                    onSelectSymbol(q.symbol);
                    onClose();
                  }}
                  className={`px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#111c36]' : 'hover:bg-[#0c1428]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#f3c64f]">
                        {q.symbol}
                      </span>
                      <span className="text-[11px] uppercase text-slate-500">{q.category}</span>
                      <span className="text-[11px] text-slate-500">
                        Â· {q.dataSource === 'real' ? 'Real' : q.dataSource === 'indicative' ? 'Indicative · OTC' : 'Simulated'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 truncate">{q.name}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-xs font-semibold text-slate-100">
                      {q.price.toFixed(q.decimals)}
                    </div>
                    <div className={`text-[11px] ${isUp ? 'text-[#4ade80]' : 'text-[#f87171]'}`}>
                      {isUp ? '+' : ''}
                      {q.changePercent24h.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Suggested extra instruments from catalog */}
            {catalog.length > 0 && (
              <div className="p-3 bg-[#040711]/50">
                <div className="text-[11px] text-slate-400 mb-2">{t.toolbar.addSymbol}:</div>
                <div className="flex flex-wrap gap-1.5">
                  {catalog
                    .filter((c) => !quotes.some((q) => q.symbol === c.symbol))
                    .map((c) => (
                      <button
                        key={c.symbol}
                        onClick={() => handleAdd(c.symbol)}
                        className="px-2.5 py-1 text-xs font-mono rounded bg-[#0c1428] border border-[#1b294a] text-slate-200 hover:border-[#d4af37] hover:text-[#f3c64f] transition-colors cursor-pointer"
                      >
                        + {c.symbol}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Instrument Info Panel */}
          <div className="p-4 bg-[#040711]/60 space-y-3 overflow-y-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Info className="w-3.5 h-3.5 text-[#f3c64f]" />
              <span>{t.toolbar.instrumentInfo}</span>
            </div>

            {inspectedQuote ? (
              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-display text-base font-bold text-[#f3c64f]">
                    {inspectedQuote.symbol}
                  </div>
                  <div className="text-slate-400">{inspectedQuote.name}</div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#1b294a]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t.toolbar.dataFeed}</span>
                    <span
                      className={
                        inspectedQuote.dataSource === 'real' ? 'text-[#4ade80]' : inspectedQuote.dataSource === 'indicative' ? 'text-cyan-400' : 'text-[#f3c64f]'
                      }
                    >
                      {inspectedQuote.dataSource === 'real'
                        ? t.common.realMarketData
                        : inspectedQuote.dataSource === 'indicative' ? 'Indicative · OTC' : t.common.simulatedFeed}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t.toolbar.precision}</span>
                    <span className="font-mono tabular-nums text-slate-100">
                      {inspectedQuote.decimals} dp
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t.toolbar.contractSize}</span>
                    <span className="font-mono tabular-nums text-slate-100">
                      {(inspectedQuote.contractSize ?? 1).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t.toolbar.range24h}</span>
                    <span className="font-mono tabular-nums text-slate-100">
                      {inspectedQuote.low24h.toFixed(inspectedQuote.decimals)} â€“{' '}
                      {inspectedQuote.high24h.toFixed(inspectedQuote.decimals)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400">{t.common.noData}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

