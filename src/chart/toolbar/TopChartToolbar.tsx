import React, {useEffect, useRef, useState} from 'react';
import {
  Activity,
  BarChart2,
  Bell,
  Camera,
  CandlestickChart,
  ChevronDown,
  FastForward,
  History,
  LineChart,
  Maximize,
  Maximize2,
  Minimize,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Settings,
  SkipForward,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Undo2,
  X,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {ChartType, DataSourceType, MarketQuote, Timeframe} from '../../types/market';

interface TopChartToolbarProps {
  symbol: string;
  quote: MarketQuote | undefined;
  dataSource: DataSourceType;
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  chartType: ChartType;
  onChartTypeChange: (ct: ChartType) => void;
  activeIndicatorCount: number;
  activeAlertCount: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onOpenSymbols: () => void;
  onOpenIndicators: () => void;
  onOpenAlerts: () => void;
  onSaveLayout: () => void;
  onTakeScreenshot: () => void;
  onOpenSettings: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onFitChart: () => void;
  onResetView: () => void;
  showQuickBuySell: boolean;
  onToggleQuickBuySell: () => void;
  onQuickBuy: () => void;
  onQuickSell: () => void;
  onClearDrawings: () => void;
  // Replay props
  replayActive: boolean;
  replayPickingStart: boolean;
  replayPlaying: boolean;
  replaySpeed: number;
  replayCursorIndex: number;
  replayTotalBars: number;
  onToggleReplay: () => void;
  onStartPickReplayBar: () => void;
  onToggleReplayPlay: () => void;
  onStepReplayForward: () => void;
  onChangeReplaySpeed: (speed: number) => void;
  onScrubReplay: (index: number) => void;
  t: TranslationDictionary;
}

const QUICK_TIMEFRAMES: Array<{value: Timeframe; label: string}> = [
  {value: '1m', label: '1m'},
  {value: '5m', label: '5m'},
  {value: '15m', label: '15m'},
  {value: '30m', label: '30m'},
  {value: '1h', label: '1H'},
  {value: '4h', label: '4H'},
  {value: '1d', label: '1D'},
  {value: '1w', label: '1W'},
  {value: '1M', label: '1M'},
];

const EXTRA_TIMEFRAMES: Array<{value: Timeframe; label: string}> = [
  {value: '2m', label: '2m'},
  {value: '3m', label: '3m'},
  {value: '2h', label: '2H'},
  {value: '6h', label: '6H'},
  {value: '12h', label: '12H'},
  {value: '3d', label: '3D'},
];

export const TopChartToolbar: React.FC<TopChartToolbarProps> = ({
  symbol,
  quote,
  dataSource,
  timeframe,
  onTimeframeChange,
  chartType,
  onChartTypeChange,
  activeIndicatorCount,
  activeAlertCount,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenSymbols,
  onOpenIndicators,
  onOpenAlerts,
  onSaveLayout,
  onTakeScreenshot,
  onOpenSettings,
  isFullscreen,
  onToggleFullscreen,
  onFitChart,
  onResetView,
  showQuickBuySell,
  onToggleQuickBuySell,
  onQuickBuy,
  onQuickSell,
  onClearDrawings,
  replayActive,
  replayPickingStart,
  replayPlaying,
  replaySpeed,
  replayCursorIndex,
  replayTotalBars,
  onToggleReplay,
  onStartPickReplayBar,
  onToggleReplayPlay,
  onStepReplayForward,
  onChangeReplaySpeed,
  onScrubReplay,
  t,
}) => {
  const [openMenu, setOpenMenu] = useState<'tf' | 'type' | 'more' | null>(null);
  const [menuPos, setMenuPos] = useState<{top: number; left: number}>({top: 0, left: 0});

  const tfBtnRef = useRef<HTMLButtonElement | null>(null);
  const typeBtnRef = useRef<HTMLButtonElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [openMenu]);

  const toggleAnchoredMenu = (
    e: React.MouseEvent,
    menu: 'tf' | 'type' | 'more',
    ref: React.RefObject<HTMLButtonElement | null>,
    alignRight = false
  ) => {
    e.stopPropagation();
    if (openMenu === menu) {
      setOpenMenu(null);
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      const left = alignRight
        ? Math.max(8, Math.min(window.innerWidth - 220, rect.right - 210))
        : Math.max(8, Math.min(window.innerWidth - 210, rect.left));
      setMenuPos({top: rect.bottom + 6, left});
    }
    setOpenMenu(menu);
  };

  const chartTypeOptions: Array<{value: ChartType; label: string; icon: React.ReactNode}> = [
    {
      value: 'candlestick',
      label: t.toolbar.chartTypes.candlestick,
      icon: <CandlestickChart className="w-3.5 h-3.5" />,
    },
    {
      value: 'hollow',
      label: t.toolbar.chartTypes.hollow,
      icon: <CandlestickChart className="w-3.5 h-3.5" />,
    },
    {
      value: 'bar',
      label: t.toolbar.chartTypes.bar,
      icon: <BarChart2 className="w-3.5 h-3.5" />,
    },
    {
      value: 'line',
      label: t.toolbar.chartTypes.line,
      icon: <LineChart className="w-3.5 h-3.5" />,
    },
    {
      value: 'area',
      label: t.toolbar.chartTypes.area,
      icon: <Activity className="w-3.5 h-3.5" />,
    },
    {
      value: 'heikin_ashi',
      label: t.toolbar.chartTypes.heikin_ashi,
      icon: <CandlestickChart className="w-3.5 h-3.5" />,
    },
    {
      value: 'baseline',
      label: t.toolbar.chartTypes.baseline,
      icon: <SlidersHorizontal className="w-3.5 h-3.5" />,
    },
  ];

  const activeChartTypeObj =
    chartTypeOptions.find((c) => c.value === chartType) ?? chartTypeOptions[0];

  const extraTfActive = EXTRA_TIMEFRAMES.some((et) => et.value === timeframe);
  const decimals = quote?.decimals ?? 2;

  return (
    <div className="bg-[#070d1c] border-b border-[#1b294a] select-none shrink-0">
      {/* Main Horizontal Toolbar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto">
        {/* 1. Symbol Selector + Add Symbol */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onOpenSymbols}
            title={t.toolbar.symbolSearch}
            className="flex items-center gap-2 px-2.5 h-8 rounded bg-[#0c1428] hover:bg-[#111c36] border border-[#1b294a] hover:border-[#d4af37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#f3c64f]" />
            <span className="font-display text-xs font-bold text-slate-50">{symbol}</span>
            {quote && (
              <span className="font-mono text-[11px] tabular-nums text-slate-300 hidden sm:inline">
                {quote.price.toFixed(decimals)}
              </span>
            )}
            <span
              className={`text-[10px] font-medium hidden md:inline ${
                dataSource === 'real' ? 'text-[#4ade80]' : dataSource === 'indicative' ? 'text-cyan-400' : 'text-[#f3c64f]'
              }`}
            >
              {dataSource === 'real' ? 'Real' : dataSource === 'indicative' ? 'Indicative · OTC' : 'Sim'}
            </span>
          </button>

          <button
            onClick={onOpenSymbols}
            title={t.toolbar.addSymbol}
            aria-label={t.toolbar.addSymbol}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-px h-5 bg-[#1b294a] shrink-0 mx-0.5" />

        {/* 2. Timeframe Quick Buttons + Extra Timeframes Dropdown */}
        <div className="flex items-center gap-0.5 shrink-0">
          {QUICK_TIMEFRAMES.map((tf) => {
            const isActive = timeframe === tf.value;
            return (
              <button
                key={tf.value}
                onClick={() => onTimeframeChange(tf.value)}
                title={tf.label}
                className={`px-2 h-8 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#d4af37] text-[#040711] font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-[#111c36]'
                }`}
              >
                {tf.label}
              </button>
            );
          })}

          <button
            ref={tfBtnRef}
            onClick={(e) => toggleAnchoredMenu(e, 'tf', tfBtnRef)}
            title={t.toolbar.moreTimeframes}
            className={`px-1.5 h-8 flex items-center gap-0.5 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              extraTfActive
                ? 'bg-[#d4af37] text-[#040711] font-bold'
                : 'text-slate-400 hover:text-white hover:bg-[#111c36]'
            }`}
          >
            {extraTfActive && (
              <span>
                {EXTRA_TIMEFRAMES.find((x) => x.value === timeframe)?.label}
              </span>
            )}
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-px h-5 bg-[#1b294a] shrink-0 mx-0.5" />

        {/* 3. Chart Type Dropdown */}
        <button
          ref={typeBtnRef}
          onClick={(e) => toggleAnchoredMenu(e, 'type', typeBtnRef)}
          title={t.toolbar.chartType}
          className="h-8 px-2.5 flex items-center gap-1.5 rounded text-xs text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeChartTypeObj.icon}
          <span className="hidden xl:inline">{activeChartTypeObj.label}</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        <div className="w-px h-5 bg-[#1b294a] shrink-0 mx-0.5" />

        {/* 4. Indicators */}
        <button
          onClick={onOpenIndicators}
          title={t.toolbar.indicators}
          className="h-8 px-2.5 flex items-center gap-1.5 rounded text-xs text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Activity className="w-3.5 h-3.5 text-[#f3c64f]" />
          <span>{t.toolbar.indicators}</span>
          <span className="font-mono text-[10px] text-slate-400">({activeIndicatorCount})</span>
        </button>

        {/* 5. Alert System */}
        <button
          onClick={onOpenAlerts}
          title={t.toolbar.alerts}
          className="h-8 px-2.5 flex items-center gap-1.5 rounded text-xs text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{t.toolbar.alerts}</span>
          {activeAlertCount > 0 && (
            <span className="font-mono text-[10px] text-[#f3c64f]">({activeAlertCount})</span>
          )}
        </button>

        {/* 6. Replay */}
        <button
          onClick={onToggleReplay}
          title={t.toolbar.replay}
          className={`h-8 px-2.5 flex items-center gap-1.5 rounded text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            replayActive
              ? 'bg-[#d4af37] text-[#040711] font-semibold'
              : 'text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{t.toolbar.replay}</span>
        </button>

        <div className="w-px h-5 bg-[#1b294a] shrink-0 mx-0.5" />

        {/* 7. Undo / Redo */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title={`${t.toolbar.undo} (Ctrl+Z)`}
            aria-label={t.toolbar.undo}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title={`${t.toolbar.redo} (Ctrl+Y)`}
            aria-label={t.toolbar.redo}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Buy/Sell Analysis Buttons (kept accessible on desktop, toggleable via More Options) */}
        {showQuickBuySell && (
          <>
            <div className="w-px h-5 bg-[#1b294a] shrink-0 mx-0.5 hidden lg:block" />
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
              <button
                onClick={onQuickBuy}
                title={t.chart.buyButton}
                className="h-7 px-2.5 flex items-center gap-1 rounded bg-[#16a34a] hover:bg-[#15803d] text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <TrendingUp className="w-3 h-3" />
                <span>{t.chart.buyButton}</span>
              </button>
              <button
                onClick={onQuickSell}
                title={t.chart.sellButton}
                className="h-7 px-2.5 flex items-center gap-1 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <TrendingDown className="w-3 h-3" />
                <span>{t.chart.sellButton}</span>
              </button>
            </div>
          </>
        )}

        {/* Right Controls Spacer */}
        <div className="flex-1 min-w-2" />

        {/* 8. Save Layout, Screenshot, Settings, Fullscreen, Fit, Reset, More */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={onSaveLayout}
            title={t.toolbar.saveLayout}
            aria-label={t.toolbar.saveLayout}
            className="h-8 px-2.5 flex items-center gap-1.5 rounded text-xs text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">{t.common.save}</span>
          </button>

          <button
            onClick={onTakeScreenshot}
            title={t.toolbar.screenshot}
            aria-label={t.toolbar.screenshot}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenSettings}
            title={t.toolbar.settings}
            aria-label={t.toolbar.settings}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onFitChart}
            title={t.toolbar.fitChart}
            aria-label={t.toolbar.fitChart}
            className="w-8 h-8 hidden sm:flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onResetView}
            title={t.toolbar.resetView}
            aria-label={t.toolbar.resetView}
            className="w-8 h-8 hidden sm:flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? t.toolbar.exitFullscreen : t.toolbar.fullscreen}
            aria-label={t.toolbar.fullscreen}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize className="w-3.5 h-3.5 text-[#f3c64f]" />
            ) : (
              <Maximize className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            ref={moreBtnRef}
            onClick={(e) => toggleAnchoredMenu(e, 'more', moreBtnRef, true)}
            title={t.toolbar.moreOptions}
            aria-label={t.toolbar.moreOptions}
            className="w-8 h-8 flex items-center justify-center rounded text-slate-200 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Historical Candle Replay Control Strip */}
      {replayActive && (
        <div className="px-3 py-2 bg-[#0c1428] border-t border-[#1b294a] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display font-semibold text-[#f3c64f]">
              {t.replayBar.title}
            </span>

            <button
              onClick={onStartPickReplayBar}
              className={`px-2.5 py-1 rounded border text-xs transition-colors cursor-pointer ${
                replayPickingStart
                  ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-semibold'
                  : 'bg-[#070d1c] text-slate-200 border-[#1b294a] hover:border-[#d4af37]'
              }`}
            >
              {t.replayBar.pickStart}
            </button>

            <button
              onClick={onToggleReplayPlay}
              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] font-semibold cursor-pointer"
            >
              {replayPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{replayPlaying ? t.replayBar.pause : t.replayBar.play}</span>
            </button>

            <button
              onClick={onStepReplayForward}
              disabled={replayCursorIndex >= replayTotalBars}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#070d1c] border border-[#1b294a] text-slate-200 hover:border-[#d4af37] disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{t.replayBar.stepForward}</span>
            </button>

            <label className="flex items-center gap-1.5 text-slate-300 ml-1">
              <FastForward className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.replayBar.speed}:</span>
              <select
                value={replaySpeed}
                onChange={(e) => onChangeReplaySpeed(Number(e.target.value))}
                className="px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a] text-slate-100 font-mono text-xs"
              >
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={5}>5x</option>
                <option value={10}>10x</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md justify-end">
            <input
              type="range"
              min={20}
              max={Math.max(20, replayTotalBars)}
              value={replayCursorIndex}
              onChange={(e) => onScrubReplay(Number(e.target.value))}
              className="flex-1 accent-[#d4af37] cursor-pointer"
            />
            <span className="font-mono text-[11px] tabular-nums text-slate-300 whitespace-nowrap">
              {t.replayBar.barProgress} {replayCursorIndex}/{replayTotalBars}
            </span>
            <button
              onClick={onToggleReplay}
              title={t.replayBar.exit}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-slate-300 hover:text-white hover:bg-[#111c36] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.replayBar.exit}</span>
            </button>
          </div>
        </div>
      )}

      {/* Anchored Dropdown Menus (rendered outside overflow container so never clipped) */}
      {openMenu === 'tf' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: menuPos.top, left: menuPos.left}}
          className="fixed z-50 w-36 bg-[#0c1428] border border-[#1b294a] rounded-lg p-1.5 shadow-2xl"
        >
          {EXTRA_TIMEFRAMES.map((et) => (
            <button
              key={et.value}
              onClick={() => {
                onTimeframeChange(et.value);
                setOpenMenu(null);
              }}
              className={`w-full text-left px-3 py-1.5 text-xs font-mono rounded transition-colors cursor-pointer ${
                timeframe === et.value
                  ? 'bg-[#d4af37] text-[#040711] font-bold'
                  : 'text-slate-200 hover:bg-[#111c36]'
              }`}
            >
              {et.label}
            </button>
          ))}
        </div>
      )}

      {openMenu === 'type' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: menuPos.top, left: menuPos.left}}
          className="fixed z-50 w-48 bg-[#0c1428] border border-[#1b294a] rounded-lg p-1.5 shadow-2xl"
        >
          {chartTypeOptions.map((ct) => (
            <button
              key={ct.value}
              onClick={() => {
                onChartTypeChange(ct.value);
                setOpenMenu(null);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                chartType === ct.value
                  ? 'bg-[#d4af37] text-[#040711] font-semibold'
                  : 'text-slate-200 hover:bg-[#111c36]'
              }`}
            >
              {ct.icon}
              <span>{ct.label}</span>
            </button>
          ))}
        </div>
      )}

      {openMenu === 'more' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: menuPos.top, left: menuPos.left}}
          className="fixed z-50 w-56 bg-[#0c1428] border border-[#1b294a] rounded-lg p-1.5 shadow-2xl space-y-0.5"
        >
          <button
            onClick={() => {
              onQuickBuy();
              setOpenMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#4ade80] hover:bg-[#111c36] rounded cursor-pointer lg:hidden"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t.chart.buyButton}</span>
          </button>
          <button
            onClick={() => {
              onQuickSell();
              setOpenMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#f87171] hover:bg-[#111c36] rounded cursor-pointer lg:hidden"
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>{t.chart.sellButton}</span>
          </button>
          <button
            onClick={() => {
              onFitChart();
              setOpenMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-[#111c36] rounded cursor-pointer"
          >
            {t.toolbar.fitChart}
          </button>
          <button
            onClick={() => {
              onResetView();
              setOpenMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-[#111c36] rounded cursor-pointer"
          >
            {t.toolbar.resetView}
          </button>
          <button
            onClick={() => {
              onToggleQuickBuySell();
              setOpenMenu(null);
            }}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-slate-200 hover:bg-[#111c36] rounded cursor-pointer"
          >
            <span>{t.toolbar.showBuySellBar}</span>
            <span className="text-[#f3c64f]">{showQuickBuySell ? 'ON' : 'OFF'}</span>
          </button>
          <button
            onClick={() => {
              onClearDrawings();
              setOpenMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-[#f87171] hover:bg-[#111c36] rounded cursor-pointer"
          >
            {t.chart.tools.clearDrawings}
          </button>
        </div>
      )}
    </div>
  );
};

