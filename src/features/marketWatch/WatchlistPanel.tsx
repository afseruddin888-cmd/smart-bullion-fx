import React, {useMemo, useState} from 'react';
import {
  Check,
  ChevronDown,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  MarketQuote,
  UserWatchlist,
  WatchlistViewMode,
} from '../../types/market';
import {InstrumentSearch} from './InstrumentSearch';
import {MarketPriceRow} from './MarketPriceRow';

interface WatchlistPanelProps {
  watchlists: UserWatchlist[];
  activeWatchlistId: string;
  onSelectWatchlist: (id: string) => void;
  onCreateWatchlist: (name: string) => void;
  onRenameWatchlist: (id: string, name: string) => void;
  onDeleteWatchlist: (id: string) => void;
  onRemoveSymbolFromList: (watchlistId: string, symbol: string) => void;
  onReorderSymbolInList: (watchlistId: string, symbol: string, dir: 'up' | 'down') => void;
  quotes: MarketQuote[];
  activeSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onOpenAddSymbolModal: () => void;
  viewMode: WatchlistViewMode;
  onChangeViewMode: (mode: WatchlistViewMode) => void;
  isPanelExpanded: boolean;
  onToggleExpandPanel: () => void;
  t: TranslationDictionary;
}

export const WatchlistPanel: React.FC<WatchlistPanelProps> = ({
  watchlists,
  activeWatchlistId,
  onSelectWatchlist,
  onCreateWatchlist,
  onRenameWatchlist,
  onDeleteWatchlist,
  onRemoveSymbolFromList,
  onReorderSymbolInList,
  quotes,
  activeSymbol,
  onSelectSymbol,
  onOpenAddSymbolModal,
  viewMode,
  onChangeViewMode,
  isPanelExpanded,
  onToggleExpandPanel,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [showWatchlistDropdown, setShowWatchlistDropdown] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [creatingName, setCreatingName] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const activeList = useMemo(
    () => watchlists.find((w) => w.id === activeWatchlistId) ?? watchlists[0],
    [watchlists, activeWatchlistId]
  );

  const quoteMap = useMemo(() => new Map(quotes.map((q) => [q.symbol, q])), [quotes]);

  const orderedQuotes = useMemo(() => {
    if (!activeList) return [];
    const q = search.trim().toLowerCase();
    const list: MarketQuote[] = [];
    for (const sym of activeList.symbols) {
      const item = quoteMap.get(sym);
      if (!item) continue;
      if (
        q &&
        !item.symbol.toLowerCase().includes(q) &&
        !item.name.toLowerCase().includes(q)
      ) {
        continue;
      }
      list.push(item);
    }
    return list;
  }, [activeList, quoteMap, search]);

  return (
    <div className="flex flex-col border-b border-[#1b294a]">
      {/* Watchlist Header Bar */}
      <div className="px-3 py-2.5 border-b border-[#1b294a] flex items-center justify-between gap-2 relative">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            onClick={() => {
              setShowWatchlistDropdown((v) => !v);
              setShowMoreMenu(false);
            }}
            className="flex items-center gap-1 text-xs font-display font-bold text-slate-100 hover:text-[#f3c64f] truncate cursor-pointer"
          >
            <span className="truncate">{activeList?.name ?? t.marketWatch.heading}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onOpenAddSymbolModal}
            title={t.marketWatch.addSymbol}
            aria-label={t.marketWatch.addSymbol}
            className="w-7 h-7 flex items-center justify-center rounded text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleExpandPanel}
            title={
              isPanelExpanded
                ? t.marketWatch.exitFullscreenPanel
                : t.marketWatch.fullscreenPanel
            }
            aria-label={t.marketWatch.fullscreenPanel}
            className="w-7 h-7 hidden lg:flex items-center justify-center rounded text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            {isPanelExpanded ? (
              <Minimize2 className="w-3.5 h-3.5 text-[#f3c64f]" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            onClick={() => {
              setShowMoreMenu((v) => !v);
              setShowWatchlistDropdown(false);
            }}
            title={t.marketWatch.moreOptions}
            aria-label={t.marketWatch.moreOptions}
            className="w-7 h-7 flex items-center justify-center rounded text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Custom Watchlist Switcher Dropdown */}
        {showWatchlistDropdown && (
          <div className="absolute left-3 right-3 top-11 z-30 bg-[#0c1428] border border-[#1b294a] rounded-lg p-2 shadow-2xl space-y-1.5">
            {watchlists.map((wl) => {
              const isCurr = wl.id === activeList?.id;
              return (
                <div
                  key={wl.id}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs ${
                    isCurr ? 'bg-[#111c36] text-[#f3c64f]' : 'text-slate-200 hover:bg-[#070d1c]'
                  }`}
                >
                  {renamingId === wl.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (renameValue.trim()) {
                          onRenameWatchlist(wl.id, renameValue.trim());
                        }
                        setRenamingId(null);
                      }}
                      className="flex items-center gap-1 flex-1"
                    >
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        autoFocus
                        className="flex-1 px-2 py-0.5 text-xs bg-[#040711] border border-[#d4af37] rounded text-slate-100"
                      />
                      <button type="submit" className="p-1 text-[#4ade80] cursor-pointer">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          onSelectWatchlist(wl.id);
                          setShowWatchlistDropdown(false);
                        }}
                        className="flex-1 text-left truncate font-medium cursor-pointer"
                      >
                        {wl.name} ({wl.symbols.length})
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setRenamingId(wl.id);
                            setRenameValue(wl.name);
                          }}
                          title={t.marketWatch.renameWatchlist}
                          className="p-1 text-slate-400 hover:text-[#f3c64f] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        {watchlists.length > 1 && (
                          <button
                            onClick={() => onDeleteWatchlist(wl.id)}
                            title={t.marketWatch.deleteWatchlist}
                            className="p-1 text-slate-400 hover:text-[#f87171] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {creatingName !== null ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (creatingName.trim()) {
                    onCreateWatchlist(creatingName.trim());
                  }
                  setCreatingName(null);
                  setShowWatchlistDropdown(false);
                }}
                className="flex items-center gap-1.5 pt-1 border-t border-[#1b294a]"
              >
                <input
                  type="text"
                  value={creatingName}
                  onChange={(e) => setCreatingName(e.target.value)}
                  placeholder={t.marketWatch.watchlistNamePlaceholder}
                  autoFocus
                  className="flex-1 px-2 py-1 text-xs bg-[#040711] border border-[#1b294a] rounded text-slate-100"
                />
                <button
                  type="submit"
                  className="px-2 py-1 text-xs font-semibold rounded bg-[#d4af37] text-[#040711] cursor-pointer"
                >
                  {t.common.add}
                </button>
                <button
                  type="button"
                  onClick={() => setCreatingName(null)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setCreatingName('')}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#f3c64f] hover:bg-[#111c36] rounded border-t border-[#1b294a] pt-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.marketWatch.createWatchlist}</span>
              </button>
            )}
          </div>
        )}

        {/* More Options Menu */}
        {showMoreMenu && (
          <div className="absolute right-3 top-11 z-30 w-48 bg-[#0c1428] border border-[#1b294a] rounded-lg p-1.5 shadow-2xl space-y-0.5">
            <button
              onClick={() => {
                onChangeViewMode('compact');
                setShowMoreMenu(false);
              }}
              className={`w-full text-left px-3 py-1.5 text-xs rounded cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-[#d4af37] text-[#040711] font-semibold'
                  : 'text-slate-200 hover:bg-[#111c36]'
              }`}
            >
              {t.marketWatch.compactView}
            </button>
            <button
              onClick={() => {
                onChangeViewMode('detailed');
                setShowMoreMenu(false);
              }}
              className={`w-full text-left px-3 py-1.5 text-xs rounded cursor-pointer ${
                viewMode === 'detailed'
                  ? 'bg-[#d4af37] text-[#040711] font-semibold'
                  : 'text-slate-200 hover:bg-[#111c36]'
              }`}
            >
              {t.marketWatch.detailedView}
            </button>
            <button
              onClick={() => {
                setShowMoreMenu(false);
                setShowWatchlistDropdown(true);
                setCreatingName('');
              }}
              className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-[#111c36] rounded cursor-pointer"
            >
              {t.marketWatch.createWatchlist}
            </button>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="p-2.5 border-b border-[#1b294a]">
        <InstrumentSearch
          search={search}
          onSearchChange={setSearch}
          onOpenAddModal={onOpenAddSymbolModal}
          t={t}
        />
      </div>

      {/* Market Price List */}
      <div className="divide-y divide-[#1b294a]/50 max-h-64 overflow-y-auto">
        {orderedQuotes.length === 0 ? (
          <div className="p-4 text-xs text-slate-400 text-center">{t.common.noData}</div>
        ) : (
          orderedQuotes.map((q, idx) => (
            <MarketPriceRow
              key={q.symbol}
              quote={q}
              isSelected={q.symbol === activeSymbol}
              viewMode={viewMode}
              canMoveUp={idx > 0 && !search}
              canMoveDown={idx < orderedQuotes.length - 1 && !search}
              canRemove={(activeList?.symbols.length ?? 0) > 1}
              onSelect={() => onSelectSymbol(q.symbol)}
              onMoveUp={() => activeList && onReorderSymbolInList(activeList.id, q.symbol, 'up')}
              onMoveDown={() =>
                activeList && onReorderSymbolInList(activeList.id, q.symbol, 'down')
              }
              onRemove={() => activeList && onRemoveSymbolFromList(activeList.id, q.symbol)}
              t={t}
            />
          ))
        )}
      </div>
    </div>
  );
};
