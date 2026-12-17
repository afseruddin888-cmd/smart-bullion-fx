import React, {useMemo, useState} from 'react';
import {Plus, Search, Star, Trash2, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {CustomUserIndicator, IndicatorSettings} from '../../types/market';

type IndicatorTab = 'all' | 'favorites' | 'traditional' | 'smc' | 'ict' | 'my' | 'recent';

interface IndicatorCatalogItem {
  key: keyof IndicatorSettings;
  category: 'traditional' | 'smc' | 'ict';
  label: string;
}

interface IndicatorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  indicators: IndicatorSettings;
  onToggleIndicator: (key: keyof IndicatorSettings) => void;
  favorites: Array<keyof IndicatorSettings>;
  onToggleFavorite: (key: keyof IndicatorSettings) => void;
  recentIndicators: Array<keyof IndicatorSettings>;
  customIndicators: CustomUserIndicator[];
  onAddCustomIndicator: (ind: CustomUserIndicator) => void;
  onToggleCustomIndicator: (id: string) => void;
  onDeleteCustomIndicator: (id: string) => void;
  t: TranslationDictionary;
}

export const IndicatorsModal: React.FC<IndicatorsModalProps> = ({
  isOpen,
  onClose,
  indicators,
  onToggleIndicator,
  favorites,
  onToggleFavorite,
  recentIndicators,
  customIndicators,
  onAddCustomIndicator,
  onToggleCustomIndicator,
  onDeleteCustomIndicator,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<IndicatorTab>('all');
  const [search, setSearch] = useState('');

  const [customName, setCustomName] = useState('');
  const [customType, setCustomType] = useState<'ema' | 'sma'>('ema');
  const [customPeriod, setCustomPeriod] = useState(9);
  const [customColor, setCustomColor] = useState('#ec4899');

  const catalog: IndicatorCatalogItem[] = useMemo(
    () => [
      {key: 'ema20', category: 'traditional', label: t.chart.ema20},
      {key: 'ema50', category: 'traditional', label: t.chart.ema50},
      {key: 'sma200', category: 'traditional', label: t.chart.sma200},
      {key: 'bollinger', category: 'traditional', label: t.chart.bollinger},
      {key: 'rsi14', category: 'traditional', label: t.chart.rsi14},
      {key: 'volume', category: 'traditional', label: t.chart.volume},
      {key: 'smcStructure', category: 'smc', label: t.chart.smcStructure},
      {key: 'smcFvg', category: 'smc', label: t.chart.smcFvg},
      {key: 'smcOrderBlocks', category: 'smc', label: t.chart.smcOrderBlocks},
      {key: 'smcLiquidity', category: 'smc', label: t.chart.smcLiquidity},
      {key: 'sessions', category: 'ict', label: t.chart.sessions},
      {key: 'killzones', category: 'ict', label: t.chart.killzones},
      {key: 'midnightOpen', category: 'ict', label: t.chart.midnightOpen},
    ],
    [t]
  );

  const visibleBuiltIn = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (activeTab === 'favorites' && !favorites.includes(item.key)) return false;
      if (activeTab === 'traditional' && item.category !== 'traditional') return false;
      if (activeTab === 'smc' && item.category !== 'smc') return false;
      if (activeTab === 'ict' && item.category !== 'ict') return false;
      if (activeTab === 'recent' && !recentIndicators.includes(item.key)) return false;
      if (activeTab === 'my') return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeTab, catalog, favorites, recentIndicators, search]);

  if (!isOpen) return null;

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      customName.trim() || `${customType.toUpperCase()} ${customPeriod}`;
    onAddCustomIndicator({
      id: `custom-${Date.now()}`,
      name: label,
      type: customType,
      period: Math.min(300, Math.max(2, customPeriod)),
      color: customColor,
      enabled: true,
    });
    setCustomName('');
  };

  const tabs: Array<{id: IndicatorTab; label: string}> = [
    {id: 'all', label: t.indicatorModal.tabs.all},
    {id: 'favorites', label: t.indicatorModal.tabs.favorites},
    {id: 'traditional', label: t.indicatorModal.tabs.traditional},
    {id: 'smc', label: t.indicatorModal.tabs.smc},
    {id: 'ict', label: t.indicatorModal.tabs.ict},
    {id: 'my', label: t.indicatorModal.tabs.my},
    {id: 'recent', label: t.indicatorModal.tabs.recent},
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-100">
            {t.indicatorModal.title}
          </h3>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[#1b294a]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.indicatorModal.searchPlaceholder}
              autoFocus
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#040711] border border-[#1b294a] rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-4 py-2 border-b border-[#1b294a] flex items-center gap-1.5 overflow-x-auto bg-[#040711]/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#d4af37] text-[#040711] font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-[#111c36]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Custom Indicator Builder in "My Indicators" */}
          {activeTab === 'my' && (
            <form
              onSubmit={handleCreateCustom}
              className="p-4 bg-[#040711] border border-[#1b294a] rounded-lg space-y-3"
            >
              <div className="text-xs font-semibold text-[#f3c64f]">
                {t.indicatorModal.createTitle}
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t.indicatorModal.namePlaceholder}
                  className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                />
                <label className="text-xs">
                  <span className="block text-[11px] text-slate-400 mb-1">
                    {t.indicatorModal.typeLabel}
                  </span>
                  <select
                    value={customType}
                    onChange={(e) => setCustomType(e.target.value as 'ema' | 'sma')}
                    className="px-2.5 py-1.5 text-xs bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                  >
                    <option value="ema">EMA</option>
                    <option value="sma">SMA</option>
                  </select>
                </label>
                <label className="text-xs">
                  <span className="block text-[11px] text-slate-400 mb-1">
                    {t.indicatorModal.periodLabel}
                  </span>
                  <input
                    type="number"
                    min={2}
                    max={300}
                    value={customPeriod}
                    onChange={(e) => setCustomPeriod(Number(e.target.value))}
                    className="w-20 px-2.5 py-1.5 text-xs font-mono bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                  />
                </label>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="w-9 h-8 rounded bg-transparent border border-[#1b294a] cursor-pointer"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.indicatorModal.createButton}</span>
                </button>
              </div>
            </form>
          )}

          {/* Custom Indicators List */}
          {(activeTab === 'my' || activeTab === 'all') && customIndicators.length > 0 && (
            <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-lg overflow-hidden">
              {customIndicators.map((ci) => (
                <div
                  key={ci.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 bg-[#0c1428]/40 hover:bg-[#0c1428]"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{backgroundColor: ci.color}}
                    />
                    <span className="text-xs font-medium text-slate-100">{ci.name}</span>
                    <span className="text-[11px] font-mono text-slate-400 uppercase">
                      {ci.type} ({ci.period})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleCustomIndicator(ci.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                        ci.enabled
                          ? 'bg-[#d4af37] text-[#040711]'
                          : 'bg-[#111c36] text-slate-300'
                      }`}
                    >
                      {ci.enabled ? t.common.active : t.common.add}
                    </button>
                    <button
                      onClick={() => onDeleteCustomIndicator(ci.id)}
                      aria-label={t.common.delete}
                      className="p-1 text-slate-400 hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'my' && customIndicators.length === 0 && (
            <div className="text-xs text-slate-400 text-center py-4">
              {t.indicatorModal.emptyMy}
            </div>
          )}

          {/* Built-in Indicators List */}
          {activeTab !== 'my' && (
            <>
              {visibleBuiltIn.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">
                  {activeTab === 'favorites'
                    ? t.indicatorModal.emptyFavorites
                    : activeTab === 'recent'
                    ? t.indicatorModal.emptyRecent
                    : t.common.noData}
                </div>
              ) : (
                <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-lg overflow-hidden">
                  {visibleBuiltIn.map((item) => {
                    const isActive = indicators[item.key];
                    const isFav = favorites.includes(item.key);
                    return (
                      <div
                        key={item.key}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#0c1428]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={() => onToggleFavorite(item.key)}
                            aria-label="Favorite"
                            className={`p-1 rounded cursor-pointer ${
                              isFav ? 'text-[#f3c64f]' : 'text-slate-600 hover:text-slate-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#f3c64f]' : ''}`} />
                          </button>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-slate-100 truncate">
                              {item.label}
                            </div>
                            <div className="text-[11px] uppercase text-slate-500">
                              {item.category}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => onToggleIndicator(item.key)}
                          className={`px-3 py-1 text-xs font-semibold rounded transition-colors shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-[#d4af37] text-[#040711]'
                              : 'bg-[#111c36] text-slate-200 hover:bg-[#1b294a]'
                          }`}
                        >
                          {isActive ? t.common.active : t.common.add}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
