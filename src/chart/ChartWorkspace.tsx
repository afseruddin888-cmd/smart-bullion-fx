import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AreaSeries,
  BarSeries,
  BaselineSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  PriceScaleMode,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import {Check, Minus, Plus, ShieldCheck, SlidersHorizontal, X} from 'lucide-react';
import type {
  DemoOrderPrefill,
  SubmittedDemoOrder,
} from '../features/demo/DemoOrderModal';
import {computeEstimatedPnL, computeRequiredMargin} from '../features/demo/demoMath';
import type {TranslationDictionary} from '../i18n/en';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateHeikinAshi,
  calculateRSI,
  calculateSMA,
  computeKillzones,
  computeMidnightOpen,
  computeTradingSessions,
  detectFairValueGaps,
  detectLiquidityLevels,
  detectOrderBlocks,
  detectSmcStructure,
  isHigherTimeframe,
} from '../indicators/calculations';
import type {
  CandlePoint,
  ChartAlert,
  ChartAppearanceSettings,
  ChartDrawing,
  ChartType,
  CustomUserIndicator,
  DataSourceType,
  DrawingStyleConfig,
  DrawingToolType,
  IndicatorSettings,
  MarketInstrument,
  MarketQuote,
  PendingDemoOrder,
  PositionAnalysisDrawing,
  SavedChartLayout,
  SavedChartTemplate,
  Timeframe,
  TrendlinePoint,
  VirtualDemoPosition,
} from '../types/market';
import {DrawingContextMenu} from './drawings/DrawingContextMenu';
import {DrawingPropertiesBar} from './drawings/DrawingPropertiesBar';
import {DrawingSettingsModal} from './drawings/DrawingSettingsModal';
import {LeftDrawingToolbar} from './drawings/LeftDrawingToolbar';
import {
  createCoordMapper,
  createVectorDrawing,
  hitTestDrawings,
  renderSingleDrawing,
} from './drawings/drawingRenderer';
import {
  getToolMeta,
  isCursorModeTool,
  isVectorDrawing,
  isVectorDrawingType,
} from './drawings/toolRegistry';
import {AlertsModal} from './toolbar/AlertsModal';
import {ChartSettingsModal} from './toolbar/ChartSettingsModal';
import {IndicatorsModal} from './toolbar/IndicatorsModal';
import {SymbolSelectorModal} from './toolbar/SymbolSelectorModal';
import {TopChartToolbar} from './toolbar/TopChartToolbar';
import {ChartZoomBar} from './zoom/ChartZoomBar';
import {FloatingNavPanel} from './zoom/FloatingNavPanel';
import {
  hitTestLivePositions,
  renderLivePositions,
  type LivePositionOverride,
  type OrderDraftPreview,
} from './livePositionOverlay';
import {
  applyDefaultViewport,
  centerCurrentPrice,
  fitAllChartData,
  fitVisibleChartData,
  getCurrentPriceRange,
  zoomHorizontal,
  zoomVertical,
} from './zoom/zoomHelpers';

interface ChartWorkspaceProps {
  symbol: string;
  onSelectSymbol: (symbol: string) => void;
  onAddSymbol: (symbol: string) => void;
  quotes: MarketQuote[];
  catalog: MarketInstrument[];
  quote: MarketQuote | undefined;
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  chartType: ChartType;
  onChartTypeChange: (ct: ChartType) => void;
  candles: CandlePoint[];
  dataSource: DataSourceType;
  loading: boolean;
  indicators: IndicatorSettings;
  onToggleIndicator: (key: keyof IndicatorSettings) => void;
  favoriteIndicators: Array<keyof IndicatorSettings>;
  onToggleFavoriteIndicator: (key: keyof IndicatorSettings) => void;
  recentIndicators: Array<keyof IndicatorSettings>;
  customIndicators: CustomUserIndicator[];
  onAddCustomIndicator: (ind: CustomUserIndicator) => void;
  onToggleCustomIndicator: (id: string) => void;
  onDeleteCustomIndicator: (id: string) => void;
  drawings: ChartDrawing[];
  onAddDrawing: (drawing: ChartDrawing) => void;
  onUpdateDrawing: (drawing: ChartDrawing) => void;
  onDuplicateDrawing: (drawing: ChartDrawing) => void;
  onDeleteDrawing: (id: string) => void;
  onClearDrawings: () => void;
  onLockAllDrawings: (locked: boolean) => void;
  onHideAllDrawings: (hidden: boolean) => void;
  onReorderDrawing: (id: string, dir: 'forward' | 'backward') => void;
  favoriteDrawingTools: DrawingToolType[];
  onToggleFavoriteDrawingTool: (tool: DrawingToolType) => void;
  recentDrawingTools: DrawingToolType[];
  onTrackRecentDrawingTool: (tool: DrawingToolType) => void;
  drawingDefaults: DrawingStyleConfig;
  onSaveDrawingDefaults: (style: DrawingStyleConfig) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  alerts: ChartAlert[];
  onCreateAlert: (alert: ChartAlert) => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  chartSettings: ChartAppearanceSettings;
  onUpdateChartSettings: (next: ChartAppearanceSettings) => void;
  onResetChartSettings: () => void;
  savedLayouts: SavedChartLayout[];
  onSaveNamedLayout: (name: string) => void;
  onLoadLayout: (layout: SavedChartLayout) => void;
  onDeleteLayout: (id: string) => void;
  savedTemplates: SavedChartTemplate[];
  onSaveTemplate: (name: string) => void;
  onLoadTemplate: (tpl: SavedChartTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  demoBalance: number;
  demoFreeMargin: number;
  openPositions: VirtualDemoPosition[];
  pendingOrders: PendingDemoOrder[];
  draftOrderPreview: OrderDraftPreview | null;
  selectedPositionId: string | null;
  onSelectPosition: (id: string | null) => void;
  onModifySlTp: (id: string, stopLoss: number, takeProfit: number) => void;
  onClosePosition: (id: string, exitPrice: number) => void;
  onSubmitDemoOrder: (order: SubmittedDemoOrder) => void;
  onOpenSideOrderPanel: (direction: 'BUY' | 'SELL', prefill?: DemoOrderPrefill | null) => void;
  openSymbolsSignal?: number;
  openAlertsSignal?: number;
  t: TranslationDictionary;
}

function getRequiredPoints(tool: DrawingToolType): number {
  const mode = getToolMeta(tool).pointMode;
  if (mode === '1') return 1;
  if (mode === '2') return 2;
  if (mode === '3') return 3;
  if (mode === '4') return 4;
  if (mode === '6') return 6;
  return 0;
}

function toLightweightScaleMode(mode: ChartAppearanceSettings['priceScaleMode']): PriceScaleMode {
  if (mode === 'logarithmic') return PriceScaleMode.Logarithmic;
  if (mode === 'percentage') return PriceScaleMode.Percentage;
  return PriceScaleMode.Normal;
}

function hexToRgbaWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(27, 41, 74, ${alpha})`;
}

function scaleRgbaString(rgba: string, mult: number): string {
  const m = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
  if (!m) return rgba;
  const a = m[4] ? Math.min(0.65, Number(m[4]) * mult) : 0.08 * mult;
  return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${a.toFixed(3)})`;
}

function translateDrawingByDelta(
  d: ChartDrawing,
  dTime: number,
  dPrice: number
): ChartDrawing {
  if (d.type === 'hline') {
    return {...d, price: d.price + dPrice};
  }
  if (d.type === 'trendline') {
    return {
      ...d,
      p1: {time: d.p1.time + dTime, price: d.p1.price + dPrice},
      p2: {time: d.p2.time + dTime, price: d.p2.price + dPrice},
    };
  }
  if (d.type === 'buy_analysis' || d.type === 'sell_analysis') {
    return {
      ...d,
      entryTime: d.entryTime + dTime,
      endTime: d.endTime + dTime,
      entryPrice: d.entryPrice + dPrice,
      stopLoss: d.stopLoss + dPrice,
      takeProfit: d.takeProfit + dPrice,
    };
  }
  if (isVectorDrawing(d)) {
    return {
      ...d,
      points: d.points.map((pt) => ({
        time: pt.time + dTime,
        price: pt.price + dPrice,
      })),
    };
  }
  return d;
}

function updateDrawingAnchorPoint(
  d: ChartDrawing,
  anchorIndex: number,
  nextPt: TrendlinePoint
): ChartDrawing {
  if (d.type === 'hline') {
    return {...d, price: nextPt.price};
  }
  if (d.type === 'trendline') {
    return anchorIndex === 0 ? {...d, p1: nextPt} : {...d, p2: nextPt};
  }
  if (d.type === 'buy_analysis' || d.type === 'sell_analysis') {
    let {entryTime, endTime, entryPrice, stopLoss, takeProfit} = d;
    const isBuy = d.direction === 'BUY';
    const minSep = Math.max(Math.abs(entryPrice) * 0.00005, 1e-6);

    if (anchorIndex === 0) {
      // Independent Entry price drag
      if (isBuy) {
        entryPrice = Math.min(takeProfit - minSep, Math.max(stopLoss + minSep, nextPt.price));
      } else {
        entryPrice = Math.max(takeProfit + minSep, Math.min(stopLoss - minSep, nextPt.price));
      }
    } else if (anchorIndex === 1) {
      // Independent Take Profit drag
      takeProfit = isBuy
        ? Math.max(entryPrice + minSep, nextPt.price)
        : Math.min(entryPrice - minSep, nextPt.price);
    } else if (anchorIndex === 2) {
      // Independent Stop Loss drag
      stopLoss = isBuy
        ? Math.min(entryPrice - minSep, nextPt.price)
        : Math.max(entryPrice + minSep, nextPt.price);
    } else if (anchorIndex === 3) {
      // Corner resize: endTime + Take Profit
      endTime = Math.max(entryTime + 60, nextPt.time);
      takeProfit = isBuy
        ? Math.max(entryPrice + minSep, nextPt.price)
        : Math.min(entryPrice - minSep, nextPt.price);
    } else if (anchorIndex === 4) {
      // Corner resize: endTime + Stop Loss
      endTime = Math.max(entryTime + 60, nextPt.time);
      stopLoss = isBuy
        ? Math.min(entryPrice - minSep, nextPt.price)
        : Math.max(entryPrice + minSep, nextPt.price);
    } else if (anchorIndex === 5) {
      // Left edge resize: entryTime
      entryTime = Math.min(endTime - 60, nextPt.time);
    } else if (anchorIndex === 6) {
      // Right edge resize: endTime
      endTime = Math.max(entryTime + 60, nextPt.time);
    }

    const risk = Math.abs(entryPrice - stopLoss);
    const reward = Math.abs(takeProfit - entryPrice);
    const riskReward = risk > 0 ? Number((reward / risk).toFixed(2)) : d.riskReward;
    return {
      ...d,
      entryTime,
      endTime,
      entryPrice,
      stopLoss,
      takeProfit,
      riskReward,
    };
  }
  if (isVectorDrawing(d)) {
    const nextPoints = d.points.map((pt, idx) => (idx === anchorIndex ? nextPt : pt));
    return {...d, points: nextPoints};
  }
  return d;
}

export const ChartWorkspace: React.FC<ChartWorkspaceProps> = ({
  symbol,
  onSelectSymbol,
  onAddSymbol,
  quotes,
  catalog,
  quote,
  timeframe,
  onTimeframeChange,
  chartType,
  onChartTypeChange,
  candles,
  dataSource,
  loading,
  indicators,
  onToggleIndicator,
  favoriteIndicators,
  onToggleFavoriteIndicator,
  recentIndicators,
  customIndicators,
  onAddCustomIndicator,
  onToggleCustomIndicator,
  onDeleteCustomIndicator,
  drawings,
  onAddDrawing,
  onUpdateDrawing,
  onDuplicateDrawing,
  onDeleteDrawing,
  onClearDrawings,
  onLockAllDrawings,
  onHideAllDrawings,
  onReorderDrawing,
  favoriteDrawingTools,
  onToggleFavoriteDrawingTool,
  recentDrawingTools,
  onTrackRecentDrawingTool,
  drawingDefaults,
  onSaveDrawingDefaults,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  alerts,
  onCreateAlert,
  onToggleAlert,
  onDeleteAlert,
  chartSettings,
  onUpdateChartSettings,
  onResetChartSettings,
  savedLayouts,
  onSaveNamedLayout,
  onLoadLayout,
  onDeleteLayout,
  savedTemplates,
  onSaveTemplate,
  onLoadTemplate,
  onDeleteTemplate,
  demoBalance,
  demoFreeMargin,
  openPositions,
  pendingOrders,
  draftOrderPreview,
  selectedPositionId,
  onSelectPosition,
  onModifySlTp,
  onClosePosition,
  onSubmitDemoOrder,
  onOpenSideOrderPanel,
  openSymbolsSignal = 0,
  openAlertsSignal = 0,
  t,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const ema20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ema50SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const sma200SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbUpperRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbLowerRef = useRef<ISeriesApi<'Line'> | null>(null);
  const rsiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const customSeriesMapRef = useRef<Map<string, ISeriesApi<'Line'>>>(new Map());
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const markersPluginRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const pendingViewportKeyRef = useRef<string>(`${symbol}:${timeframe}`);
  const candlesSnapshotAtSwitchRef = useRef<CandlePoint[] | null>(null);

  const [activeTool, setActiveTool] = useState<DrawingToolType>('cursor');
  const [panMode, setPanMode] = useState(false);
  const [hoverCursor, setHoverCursor] = useState<string | null>(null);
  const [stayInDrawingMode, setStayInDrawingMode] = useState(false);
  const [pendingPoints, setPendingPoints] = useState<TrendlinePoint[]>([]);
  const [previewPoint, setPreviewPoint] = useState<TrendlinePoint | null>(null);
  const [freehandPoints, setFreehandPoints] = useState<TrendlinePoint[]>([]);
  const isFreehandDrawingRef = useRef(false);

  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  const [settingsModalDrawingId, setSettingsModalDrawingId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    drawing: ChartDrawing | null;
  } | null>(null);

  const [dragPreviewDrawing, setDragPreviewDrawing] = useState<ChartDrawing | null>(null);
  const dragSessionRef = useRef<{
    original: ChartDrawing;
    anchorIndex: number | null;
    startPt: TrendlinePoint;
  } | null>(null);

  const bgPanSessionRef = useRef<{
    startY: number;
    plotHeight: number;
    startRange: {from: number; to: number} | null;
    autoScaleAtStart: boolean;
    didPanVertically: boolean;
  } | null>(null);
  const axisDragRef = useRef<{startY: number; autoScaleAtStart: boolean} | null>(null);

  const [isLeftToolbarCollapsed, setIsLeftToolbarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sbfx_left_toolbar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sbfx_left_toolbar_collapsed', String(isLeftToolbarCollapsed));
    } catch {
      // ignore storage errors
    }
  }, [isLeftToolbarCollapsed]);

  const [hoverCandle, setHoverCandle] = useState<CandlePoint | null>(null);

  // Modals & Quick Order Controls
  const [symbolsOpen, setSymbolsOpen] = useState(false);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickLot, setQuickLot] = useState<number>(0.1);
  const [livePosDragOverride, setLivePosDragOverride] = useState<LivePositionOverride | null>(null);
  const livePosDragRef = useRef<{positionId: string; field: 'tp' | 'sl'} | null>(null);

  useEffect(() => {
    if (openSymbolsSignal > 0) setSymbolsOpen(true);
  }, [openSymbolsSignal]);

  useEffect(() => {
    if (openAlertsSignal > 0) setAlertsOpen(true);
  }, [openAlertsSignal]);

  // UI Toggles & Toasts
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showQuickBuySell, setShowQuickBuySell] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Replay State
  const [replayActive, setReplayActive] = useState(false);
  const [replayPickingStart, setReplayPickingStart] = useState(false);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(2);
  const [replayCursorIndex, setReplayCursorIndex] = useState<number>(candles.length);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const handleSelectTool = useCallback(
    (tool: DrawingToolType) => {
      setPendingPoints([]);
      setPreviewPoint(null);
      setFreehandPoints([]);
      isFreehandDrawingRef.current = false;
      setActiveTool(tool);
      setPanMode(false);
      if (!isCursorModeTool(tool) && tool !== 'eraser') {
        setSelectedDrawingId(null);
        onTrackRecentDrawingTool(tool);
      }
    },
    [onTrackRecentDrawingTool]
  );

  // Preserve drawings; reset only in-progress drafts & viewport when switching symbol/timeframe
  useEffect(() => {
    pendingViewportKeyRef.current = `${symbol}:${timeframe}`;
    candlesSnapshotAtSwitchRef.current = candles;
    setPendingPoints([]);
    setPreviewPoint(null);
    setSelectedDrawingId(null);
  }, [symbol, timeframe]);

  // Replay timers
  useEffect(() => {
    if (!replayActive) {
      setReplayCursorIndex(candles.length);
      setReplayPlaying(false);
      setReplayPickingStart(false);
    } else if (replayCursorIndex > candles.length) {
      setReplayCursorIndex(candles.length);
    }
  }, [candles.length, replayActive, replayCursorIndex]);

  useEffect(() => {
    if (!replayActive || !replayPlaying) return;
    const intervalMs = Math.max(100, Math.round(1000 / replaySpeed));
    const timer = setInterval(() => {
      setReplayCursorIndex((idx) => {
        if (idx >= candles.length) {
          setReplayPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [replayActive, replayPlaying, replaySpeed, candles.length]);

  const displayedCandles = useMemo(() => {
    if (!replayActive) return candles;
    return candles.slice(0, Math.max(20, Math.min(candles.length, replayCursorIndex)));
  }, [candles, replayActive, replayCursorIndex]);

  const seriesCandles = useMemo(() => {
    if (chartType === 'heikin_ashi') {
      return calculateHeikinAshi(displayedCandles);
    }
    return displayedCandles;
  }, [displayedCandles, chartType]);

  const decimals = quote?.decimals ?? 2;
  const latestCandle = displayedCandles[displayedCandles.length - 1] ?? null;
  const displayCandle = hoverCandle ?? latestCandle;
  const liveBid = quote?.bid ?? latestCandle?.close ?? 0;
  const liveAsk = quote?.ask ?? latestCandle?.close ?? 0;

  const fvgs = useMemo(
    () => (indicators.smcFvg ? detectFairValueGaps(displayedCandles) : []),
    [displayedCandles, indicators.smcFvg]
  );
  const orderBlocks = useMemo(
    () => (indicators.smcOrderBlocks ? detectOrderBlocks(displayedCandles) : []),
    [displayedCandles, indicators.smcOrderBlocks]
  );
  const liquidityLevels = useMemo(
    () => (indicators.smcLiquidity ? detectLiquidityLevels(displayedCandles) : []),
    [displayedCandles, indicators.smcLiquidity]
  );
  const midnightOpenPrice = useMemo(
    () => (indicators.midnightOpen ? computeMidnightOpen(displayedCandles) : null),
    [displayedCandles, indicators.midnightOpen]
  );
  const sessions = useMemo(
    () => (indicators.sessions ? computeTradingSessions(displayedCandles, timeframe) : []),
    [displayedCandles, timeframe, indicators.sessions]
  );
  const killzones = useMemo(
    () => (indicators.killzones ? computeKillzones(displayedCandles, timeframe) : []),
    [displayedCandles, timeframe, indicators.killzones]
  );

  const symbolDrawings = useMemo(() => {
    const base = drawings.filter((d) => d.symbol === symbol);
    if (!dragPreviewDrawing) return base;
    return base.map((d) => (d.id === dragPreviewDrawing.id ? dragPreviewDrawing : d));
  }, [drawings, symbol, dragPreviewDrawing]);

  const symbolOpenPositions = useMemo(
    () => openPositions.filter((p) => p.status === 'open' && p.symbol === symbol),
    [openPositions, symbol]
  );

  const symbolPendingOrders = useMemo(
    () => pendingOrders.filter((o) => o.symbol === symbol),
    [pendingOrders, symbol]
  );

  const symbolDraftPreview = useMemo(
    () =>
      draftOrderPreview && draftOrderPreview.active && draftOrderPreview.symbol === symbol
        ? draftOrderPreview
        : null,
    [draftOrderPreview, symbol]
  );

  const selectedDrawing = useMemo(
    () => symbolDrawings.find((d) => d.id === selectedDrawingId) ?? null,
    [symbolDrawings, selectedDrawingId]
  );

  const settingsModalDrawing = useMemo(
    () => symbolDrawings.find((d) => d.id === settingsModalDrawingId) ?? null,
    [symbolDrawings, settingsModalDrawingId]
  );

  const allLocked =
    symbolDrawings.length > 0 && symbolDrawings.every((d) => Boolean(d.locked));
  const allHidden =
    symbolDrawings.length > 0 && symbolDrawings.every((d) => Boolean(d.hidden));

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          if (canRedo) onRedo();
        } else if (canUndo) {
          onUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        if (canRedo) onRedo();
        return;
      }
      if (e.key === 'Escape') {
        setPendingPoints([]);
        setPreviewPoint(null);
        setFreehandPoints([]);
        setSelectedDrawingId(null);
        setContextMenu(null);
        setActiveTool('cursor');
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedDrawing && !selectedDrawing.locked) {
        e.preventDefault();
        onDeleteDrawing(selectedDrawing.id);
        setSelectedDrawingId(null);
        return;
      }
      if (e.altKey) {
        const k = e.key.toLowerCase();
        const map: Record<string, DrawingToolType> = {
          t: 'trendline',
          h: 'hline',
          v: 'vline',
          c: 'cross_line',
          e: 'eraser',
          f: 'fib_retracement',
          g: 'gann_box',
          l: 'buy_analysis',
          s: 'sell_analysis',
          r: 'rectangle',
          b: 'brush',
          m: 'measure',
          x: 'text',
        };
        if (map[k]) {
          e.preventDefault();
          handleSelectTool(map[k]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, onUndo, onRedo, selectedDrawing, onDeleteDrawing, handleSelectTool]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const activeIndicatorCount = useMemo(() => {
    const builtInCount = Object.values(indicators).filter(Boolean).length;
    const customCount = customIndicators.filter((c) => c.enabled).length;
    return builtInCount + customCount;
  }, [indicators, customIndicators]);

  const activeAlertCount = useMemo(
    () => alerts.filter((a) => a.symbol === symbol && a.active && !a.triggered).length,
    [alerts, symbol]
  );

  // Live preview draft while drawing
  const liveDraftDrawing = useMemo<ChartDrawing | null>(() => {
    if (isCursorModeTool(activeTool) || activeTool === 'eraser') return null;

    if (
      (activeTool === 'brush' || activeTool === 'highlighter') &&
      freehandPoints.length >= 2
    ) {
      return createVectorDrawing(activeTool, symbol, freehandPoints, drawingDefaults);
    }

    if (pendingPoints.length === 0) return null;
    const pts = previewPoint ? [...pendingPoints, previewPoint] : pendingPoints;
    if (pts.length < 2) return null;

    if (activeTool === 'trendline') {
      return {
        id: '__preview__',
        type: 'trendline',
        symbol,
        p1: pts[0],
        p2: pts[1],
        color: drawingDefaults.color,
        bgColor: drawingDefaults.bgColor,
        lineWidth: drawingDefaults.lineWidth,
        lineStyle: drawingDefaults.lineStyle,
        extendLeft: drawingDefaults.extendLeft,
        extendRight: drawingDefaults.extendRight,
      };
    }

    if (!isVectorDrawingType(activeTool)) {
      return null;
    }

    return createVectorDrawing(activeTool, symbol, pts, drawingDefaults);
  }, [activeTool, freehandPoints, pendingPoints, previewPoint, symbol, drawingDefaults]);

  const drawOverlayRef = useRef<() => void>(() => {});

  const drawOverlay = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    const chart = chartRef.current;
    const series = mainSeriesRef.current;
    if (!canvas || !chart || !series) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const timeScale = chart.timeScale();
    const plotHeight = Math.max(0, height - (indicators.rsi14 ? 130 : 28));
    const plotWidth = Math.max(0, width - 68);
    const mapper = createCoordMapper(chart, series, displayedCandles, plotWidth, plotHeight);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, plotWidth, plotHeight);
    ctx.clip();

    if (chartSettings.showWatermark) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.045)';
      ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${symbol} Â· ${timeframe.toUpperCase()}`, plotWidth / 2, plotHeight / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    // 1. Trading Sessions & ICT Killzones (opacity customized by user)
    const activeBands = [...sessions, ...killzones];
    if (activeBands.length > 0 && displayedCandles.length > 1) {
      const firstCandleTime = displayedCandles[0].time;
      const lastCandleTime = displayedCandles[displayedCandles.length - 1].time;
      const stepSec = displayedCandles[1].time - displayedCandles[0].time;

      for (const s of activeBands) {
        if (s.endTime < firstCandleTime || s.startTime > lastCandleTime + stepSec) continue;
        const clampedStart = Math.max(s.startTime, firstCandleTime);
        const clampedEnd = Math.min(s.endTime, lastCandleTime);
        const x1 = timeScale.timeToCoordinate(clampedStart as Time);
        const x2 = timeScale.timeToCoordinate(clampedEnd as Time);
        if (x1 === null || x2 === null) continue;
        const left = Math.min(x1, x2);
        const bandWidth = Math.max(2, Math.abs(x2 - x1));
        ctx.fillStyle = scaleRgbaString(s.color, chartSettings.sessionOpacity);
        ctx.fillRect(left, 0, bandWidth, plotHeight);

        if (bandWidth > 38) {
          ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillText(s.name, left + 6, 16);
        }
      }
    }

    // 2. SMC Order Blocks
    for (const ob of orderBlocks) {
      const yTop = series.priceToCoordinate(ob.top);
      const yBottom = series.priceToCoordinate(ob.bottom);
      const xStart = timeScale.timeToCoordinate(ob.startTime as Time);
      if (yTop === null || yBottom === null) continue;

      const x1 = xStart ?? 0;
      const boxTop = Math.min(yTop, yBottom);
      const boxHeight = Math.max(3, Math.abs(yBottom - yTop));
      ctx.fillStyle =
        ob.type === 'bullish' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(249, 115, 22, 0.14)';
      ctx.strokeStyle =
        ob.type === 'bullish' ? 'rgba(56, 189, 248, 0.55)' : 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 1;
      ctx.fillRect(x1, boxTop, plotWidth - x1, boxHeight);
      ctx.strokeRect(x1, boxTop, plotWidth - x1, boxHeight);

      if (boxHeight >= 11) {
        ctx.fillStyle = ob.type === 'bullish' ? '#7dd3fc' : '#fdba74';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(ob.type === 'bullish' ? 'OB+' : 'OB-', x1 + 6, boxTop + 11);
      }
    }

    // 3. SMC Fair Value Gaps (FVG)
    for (const gap of fvgs) {
      const yTop = series.priceToCoordinate(gap.top);
      const yBottom = series.priceToCoordinate(gap.bottom);
      const xStart = timeScale.timeToCoordinate(gap.startTime as Time);
      if (yTop === null || yBottom === null) continue;

      const x1 = xStart ?? 0;
      const boxTop = Math.min(yTop, yBottom);
      const boxHeight = Math.max(2, Math.abs(yBottom - yTop));
      ctx.fillStyle =
        gap.type === 'bullish' ? 'rgba(22, 163, 74, 0.14)' : 'rgba(220, 38, 38, 0.14)';
      ctx.strokeStyle =
        gap.type === 'bullish' ? 'rgba(22, 163, 74, 0.45)' : 'rgba(220, 38, 38, 0.45)';
      ctx.lineWidth = 1;
      ctx.fillRect(x1, boxTop, plotWidth - x1, boxHeight);
      ctx.strokeRect(x1, boxTop, plotWidth - x1, boxHeight);

      if (boxHeight >= 11) {
        ctx.fillStyle = gap.type === 'bullish' ? '#4ade80' : '#f87171';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText('FVG', x1 + 6, boxTop + 11);
      }
    }

    // 4. SMC Liquidity Levels
    for (const liq of liquidityLevels) {
      const y = series.priceToCoordinate(liq.price);
      const xStart = timeScale.timeToCoordinate(liq.startTime as Time);
      if (y === null) continue;
      const x1 = xStart ?? 0;
      ctx.strokeStyle = liq.type === 'EQH' ? '#f87171' : '#4ade80';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(plotWidth, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = liq.type === 'EQH' ? '#f87171' : '#4ade80';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(liq.type, Math.max(8, plotWidth - 36), y - 4);
    }

    // 5. ICT Midnight Open
    if (midnightOpenPrice !== null) {
      const y = series.priceToCoordinate(midnightOpenPrice);
      if (y !== null) {
        ctx.strokeStyle = 'rgba(243, 198, 79, 0.65)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(plotWidth, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#f3c64f';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText('00:00 Open', 10, y - 4);
      }
    }

    // 6. All Committed User Drawings
    for (const drawing of symbolDrawings) {
      renderSingleDrawing(
        ctx,
        drawing,
        mapper,
        displayedCandles,
        decimals,
        drawing.id === selectedDrawingId,
        () => drawOverlayRef.current()
      );
    }

    // 7. Live Rubberband / Freehand Preview
    if (liveDraftDrawing) {
      renderSingleDrawing(ctx, liveDraftDrawing, mapper, displayedCandles, decimals, false);
    }

    // 8. Live Demo Positions (TradingView-style Entry, TP, SL bracket lines + live P&L)
    renderLivePositions(
      ctx,
      symbolOpenPositions,
      symbolPendingOrders,
      symbolDraftPreview,
      mapper,
      decimals,
      liveBid,
      liveAsk,
      selectedPositionId,
      livePosDragOverride
    );

    for (const pt of pendingPoints) {
      const px = mapper.timeToX(pt.time);
      const py = mapper.priceToY(pt.price);
      if (px !== null && py !== null) {
        ctx.fillStyle = '#f3c64f';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }, [
    chartSettings.showWatermark,
    chartSettings.sessionOpacity,
    decimals,
    displayedCandles,
    fvgs,
    indicators.rsi14,
    killzones,
    liquidityLevels,
    liveAsk,
    liveBid,
    liveDraftDrawing,
    livePosDragOverride,
    midnightOpenPrice,
    orderBlocks,
    pendingPoints,
    selectedDrawingId,
    selectedPositionId,
    sessions,
    symbol,
    symbolDraftPreview,
    symbolDrawings,
    symbolOpenPositions,
    symbolPendingOrders,
    timeframe,
  ]);

  useEffect(() => {
    drawOverlayRef.current = drawOverlay;
  }, [drawOverlay]);

  const mountMainSeries = useCallback(
    (chart: IChartApi, type: ChartType) => {
      if (markersPluginRef.current) {
        markersPluginRef.current.detach();
        markersPluginRef.current = null;
      }
      if (mainSeriesRef.current) {
        chart.removeSeries(mainSeriesRef.current);
        mainSeriesRef.current = null;
      }

      const upColor = chartSettings.upColor;
      const downColor = chartSettings.downColor;

      let created: ISeriesApi<SeriesType>;
      if (type === 'candlestick' || type === 'heikin_ashi') {
        created = chart.addSeries(CandlestickSeries, {
          upColor,
          downColor,
          borderVisible: false,
          wickUpColor: upColor,
          wickDownColor: downColor,
        });
      } else if (type === 'hollow') {
        created = chart.addSeries(CandlestickSeries, {
          upColor: 'transparent',
          downColor,
          borderVisible: true,
          borderUpColor: upColor,
          borderDownColor: downColor,
          wickUpColor: upColor,
          wickDownColor: downColor,
        });
      } else if (type === 'bar') {
        created = chart.addSeries(BarSeries, {upColor, downColor});
      } else if (type === 'line') {
        created = chart.addSeries(LineSeries, {color: '#f3c64f', lineWidth: 2});
      } else if (type === 'area') {
        created = chart.addSeries(AreaSeries, {
          lineColor: '#f3c64f',
          topColor: 'rgba(212, 175, 55, 0.35)',
          bottomColor: 'rgba(212, 175, 55, 0.02)',
          lineWidth: 2,
        });
      } else {
        const baseVal = seriesCandles[0]?.close ?? 0;
        created = chart.addSeries(BaselineSeries, {
          baseValue: {type: 'price', price: baseVal},
          topLineColor: upColor,
          topFillColor1: 'rgba(22, 163, 74, 0.25)',
          topFillColor2: 'rgba(22, 163, 74, 0.02)',
          bottomLineColor: downColor,
          bottomFillColor1: 'rgba(220, 38, 38, 0.02)',
          bottomFillColor2: 'rgba(220, 38, 38, 0.25)',
        });
      }

      mainSeriesRef.current = created;
      markersPluginRef.current = createSeriesMarkers(created, []);
    },
    [chartSettings.downColor, chartSettings.upColor, seriesCandles]
  );

  // Mount Lightweight Charts instance once
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    const gridRgba = hexToRgbaWithAlpha(chartSettings.gridColor, 0.35);

    const chart = createChart(container, {
      layout: {
        background: {type: ColorType.Solid, color: chartSettings.backgroundColor},
        textColor: '#94a3b8',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: {color: gridRgba, visible: chartSettings.showGrid},
        horzLines: {color: gridRgba, visible: chartSettings.showGrid},
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {color: 'rgba(212, 175, 55, 0.55)', labelBackgroundColor: '#111c36'},
        horzLine: {color: 'rgba(212, 175, 55, 0.55)', labelBackgroundColor: '#111c36'},
      },
      rightPriceScale: {
        visible: true,
        borderColor: '#1b294a',
        autoScale: chartSettings.autoScale,
        mode: toLightweightScaleMode(chartSettings.priceScaleMode),
        scaleMargins: {top: 0.1, bottom: 0.16},
        minimumWidth: 68,
      },
      timeScale: {
        borderColor: '#1b294a',
        timeVisible: true,
        secondsVisible: false,
        barSpacing: 8,
        minBarSpacing: 1.5,
        rightOffset: 8,
      },
      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        axisPressedMouseMove: {time: true, price: true},
        axisDoubleClickReset: {time: true, price: true},
        mouseWheel: false,
        pinch: true,
      },
    });

    chartRef.current = chart;
    mountMainSeries(chart, chartType);

    ema20SeriesRef.current = chart.addSeries(LineSeries, {
      color: '#f3c64f',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    ema50SeriesRef.current = chart.addSeries(LineSeries, {
      color: '#38bdf8',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    sma200SeriesRef.current = chart.addSeries(LineSeries, {
      color: '#a855f7',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    bbUpperRef.current = chart.addSeries(LineSeries, {
      color: 'rgba(148, 163, 184, 0.65)',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    bbLowerRef.current = chart.addSeries(LineSeries, {
      color: 'rgba(148, 163, 184, 0.65)',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: {type: 'volume'},
      priceScaleId: '',
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: {top: 0.84, bottom: 0},
    });
    volumeSeriesRef.current = volumeSeries;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const {width, height} = entry.contentRect;
        if (width > 0 && height > 0) {
          chart.applyOptions({width, height});
          drawOverlayRef.current();
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      customSeriesMapRef.current.clear();
      chart.remove();
      chartRef.current = null;
      mainSeriesRef.current = null;
      ema20SeriesRef.current = null;
      ema50SeriesRef.current = null;
      sma200SeriesRef.current = null;
      bbUpperRef.current = null;
      bbLowerRef.current = null;
      rsiSeriesRef.current = null;
      volumeSeriesRef.current = null;
      markersPluginRef.current = null;
    };
  }, []);

  // Sync dynamic Chart Appearance, Background, Grid, Scale Mode, and Crosshair cursor mode
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const gridRgba = hexToRgbaWithAlpha(chartSettings.gridColor, 0.35);
    const showCrosshairLines = activeTool === 'cursor' || !isCursorModeTool(activeTool);

    chart.applyOptions({
      layout: {
        background: {type: ColorType.Solid, color: chartSettings.backgroundColor},
      },
      grid: {
        vertLines: {color: gridRgba, visible: chartSettings.showGrid},
        horzLines: {color: gridRgba, visible: chartSettings.showGrid},
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {visible: showCrosshairLines},
        horzLine: {visible: showCrosshairLines},
      },
      rightPriceScale: {
        autoScale: chartSettings.autoScale,
        mode: toLightweightScaleMode(chartSettings.priceScaleMode),
      },
      handleScale: {
        mouseWheel: false,
      },
    });
  }, [
    chartSettings.backgroundColor,
    chartSettings.gridColor,
    chartSettings.showGrid,
    chartSettings.autoScale,
    chartSettings.priceScaleMode,
    activeTool,
  ]);

  // Unified Chart Wheel Handler: prevents accidental page scrolling,
  // Mouse Wheel -> horizontal zoom anchored to cursor,
  // Shift + Mouse Wheel -> vertical price-axis zoom.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (e: WheelEvent) => {
      const chart = chartRef.current;
      if (!chart) return;
      e.preventDefault();
      e.stopPropagation();

      const rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (rawDelta === 0) return;

      const zoomIn = chartSettings.reverseScrollZoom ? rawDelta > 0 : rawDelta < 0;
      const factor = zoomIn ? 0.88 : 1.14;

      if (e.shiftKey) {
        zoomVertical(chart, displayedCandles, indicators, factor, () => {
          if (chartSettings.autoScale) {
            onUpdateChartSettings({...chartSettings, autoScale: false});
          }
        });
      } else {
        const rect = viewport.getBoundingClientRect();
        const plotW = Math.max(1, rect.width - 68);
        const ratio = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / plotW));
        zoomHorizontal(chart, factor, ratio);
      }
      requestAnimationFrame(() => drawOverlay());
    };

    viewport.addEventListener('wheel', onWheel, {passive: false});
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [
    chartSettings,
    displayedCandles,
    drawOverlay,
    indicators,
    onUpdateChartSettings,
  ]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.applyOptions({
      timeScale: {
        timeVisible: !isHigherTimeframe(timeframe),
        secondsVisible: timeframe === '1m' || timeframe === '2m' || timeframe === '3m',
      },
    });
  }, [timeframe]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const prevRange = chart.timeScale().getVisibleLogicalRange();
    mountMainSeries(chart, chartType);
    if (prevRange) {
      requestAnimationFrame(() => {
        chart.timeScale().setVisibleLogicalRange(prevRange);
      });
    }
  }, [chartType, chartSettings.upColor, chartSettings.downColor]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    if (indicators.rsi14) {
      if (!rsiSeriesRef.current) {
        rsiSeriesRef.current = chart.addSeries(
          LineSeries,
          {color: '#c084fc', lineWidth: 2, priceLineVisible: false},
          1
        );
      }
      rsiSeriesRef.current.setData(
        calculateRSI(displayedCandles, 14).map((p) => ({time: p.time as Time, value: p.value}))
      );
    } else if (rsiSeriesRef.current) {
      chart.removeSeries(rsiSeriesRef.current);
      rsiSeriesRef.current = null;
    }
  }, [indicators.rsi14, displayedCandles]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const activeIds = new Set(customIndicators.filter((c) => c.enabled).map((c) => c.id));
    for (const [id, seriesApi] of customSeriesMapRef.current.entries()) {
      if (!activeIds.has(id)) {
        chart.removeSeries(seriesApi);
        customSeriesMapRef.current.delete(id);
      }
    }

    for (const ci of customIndicators) {
      if (!ci.enabled) continue;
      let seriesApi = customSeriesMapRef.current.get(ci.id);
      if (!seriesApi) {
        seriesApi = chart.addSeries(LineSeries, {
          color: ci.color,
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: false,
        });
        customSeriesMapRef.current.set(ci.id, seriesApi);
      } else {
        seriesApi.applyOptions({color: ci.color});
      }
      const linePts =
        ci.type === 'ema'
          ? calculateEMA(displayedCandles, ci.period)
          : calculateSMA(displayedCandles, ci.period);
      seriesApi.setData(linePts.map((p) => ({time: p.time as Time, value: p.value})));
    }
  }, [customIndicators, displayedCandles]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const onCrosshairMove = (param: {time?: Time; seriesData: Map<unknown, unknown>}) => {
      const series = mainSeriesRef.current;
      if (!param.time || !series) {
        setHoverCandle(null);
        return;
      }
      const match = displayedCandles.find((c) => c.time === Number(param.time));
      if (match) setHoverCandle(match);
    };

    const onRangeChange = () => drawOverlay();

    chart.subscribeCrosshairMove(onCrosshairMove as never);
    chart.timeScale().subscribeVisibleLogicalRangeChange(onRangeChange);

    return () => {
      chart.unsubscribeCrosshairMove(onCrosshairMove as never);
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(onRangeChange);
    };
  }, [displayedCandles, drawOverlay]);

  useEffect(() => {
    const chart = chartRef.current;
    const mainSeries = mainSeriesRef.current;
    const ema20Series = ema20SeriesRef.current;
    const ema50Series = ema50SeriesRef.current;
    const sma200Series = sma200SeriesRef.current;
    const bbUpper = bbUpperRef.current;
    const bbLower = bbLowerRef.current;
    const volumeSeries = volumeSeriesRef.current;
    const markersPlugin = markersPluginRef.current;
    if (
      !chart ||
      !mainSeries ||
      !ema20Series ||
      !ema50Series ||
      !sma200Series ||
      !bbUpper ||
      !bbLower ||
      !volumeSeries ||
      !markersPlugin
    ) {
      return;
    }

    mainSeries.applyOptions({
      priceFormat: {
        type: 'price',
        precision: decimals,
        minMove: Number((1 / Math.pow(10, decimals)).toFixed(decimals)),
      },
    });

    if (seriesCandles.length === 0) return;

    if (chartType === 'line' || chartType === 'area' || chartType === 'baseline') {
      mainSeries.setData(seriesCandles.map((c) => ({time: c.time as Time, value: c.close})));
    } else {
      mainSeries.setData(
        seriesCandles.map((c) => ({
          time: c.time as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
    }

    ema20Series.setData(
      indicators.ema20
        ? calculateEMA(displayedCandles, 20).map((p) => ({time: p.time as Time, value: p.value}))
        : []
    );
    ema50Series.setData(
      indicators.ema50
        ? calculateEMA(displayedCandles, 50).map((p) => ({time: p.time as Time, value: p.value}))
        : []
    );
    sma200Series.setData(
      indicators.sma200
        ? calculateSMA(displayedCandles, 200).map((p) => ({time: p.time as Time, value: p.value}))
        : []
    );

    if (indicators.bollinger) {
      const bb = calculateBollingerBands(displayedCandles, 20, 2);
      bbUpper.setData(bb.upper.map((p) => ({time: p.time as Time, value: p.value})));
      bbLower.setData(bb.lower.map((p) => ({time: p.time as Time, value: p.value})));
    } else {
      bbUpper.setData([]);
      bbLower.setData([]);
    }

    if (indicators.volume && chartSettings.showVolume) {
      volumeSeries.setData(
        displayedCandles.map((c) => ({
          time: c.time as Time,
          value: c.volume,
          color:
            c.close >= c.open ? 'rgba(22, 163, 74, 0.35)' : 'rgba(220, 38, 38, 0.35)',
        }))
      );
    } else {
      volumeSeries.setData([]);
    }

    if (indicators.smcStructure) {
      const structMarkers = detectSmcStructure(displayedCandles);
      markersPlugin.setMarkers(
        structMarkers.map((m) => ({
          time: m.time as Time,
          position: m.position,
          color: m.color,
          shape: m.shape,
          text: m.text,
        }))
      );
    } else {
      markersPlugin.setMarkers([]);
    }

    if (
      pendingViewportKeyRef.current === `${symbol}:${timeframe}` &&
      candles !== candlesSnapshotAtSwitchRef.current
    ) {
      pendingViewportKeyRef.current = '';
      requestAnimationFrame(() => {
        if (!chartRef.current) return;
        applyDefaultViewport(chartRef.current, displayedCandles.length, () => {
          if (!chartSettings.autoScale) {
            onUpdateChartSettings({...chartSettings, autoScale: true});
          }
        });
        drawOverlay();
      });
    } else {
      drawOverlay();
    }
  }, [
    candles,
    seriesCandles,
    displayedCandles,
    chartType,
    decimals,
    indicators,
    chartSettings.showVolume,
    symbol,
    timeframe,
    drawOverlay,
  ]);

  useEffect(() => {
    drawOverlay();
  }, [drawOverlay]);

  const eventToChartPoint = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = overlayCanvasRef.current;
      const chart = chartRef.current;
      const series = mainSeriesRef.current;
      if (!canvas || !chart || !series || displayedCandles.length === 0) return null;

      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const plotWidth = Math.max(0, rect.width - 68);
      const plotHeight = Math.max(0, rect.height - (indicators.rsi14 ? 130 : 28));
      const mapper = createCoordMapper(chart, series, displayedCandles, plotWidth, plotHeight);
      const rawPrice = mapper.yToPrice(y);
      const rawTime = mapper.xToTime(x);
      if (rawPrice === null || rawTime === null) return null;
      return {
        x,
        y,
        plotWidth,
        plotHeight,
        mapper,
        point: {
          time: rawTime,
          price: Number(rawPrice.toFixed(decimals)),
        },
      };
    },
    [displayedCandles, decimals, indicators.rsi14]
  );

  const finalizeAfterDraw = useCallback(
    (justPlacedTool: DrawingToolType) => {
      setPendingPoints([]);
      setPreviewPoint(null);
      if (!stayInDrawingMode) {
        setActiveTool('cursor');
      } else {
        setActiveTool(justPlacedTool);
      }
    },
    [stayInDrawingMode]
  );

  const commitPointsTool = useCallback(
    (tool: DrawingToolType, pts: TrendlinePoint[]) => {
      if (isCursorModeTool(tool) || tool === 'eraser' || tool === 'hline' || tool === 'buy_analysis' || tool === 'sell_analysis') {
        return;
      }
      if (tool === 'trendline') {
        onAddDrawing({
          id: `trend-${Date.now()}`,
          type: 'trendline',
          symbol,
          p1: pts[0],
          p2: pts[1],
          color: drawingDefaults.color,
          bgColor: drawingDefaults.bgColor,
          lineWidth: drawingDefaults.lineWidth,
          lineStyle: drawingDefaults.lineStyle,
          extendLeft: drawingDefaults.extendLeft,
          extendRight: drawingDefaults.extendRight,
          locked: false,
          hidden: false,
        });
      } else if (isVectorDrawingType(tool)) {
        const textTools: DrawingToolType[] = [
          'text',
          'note',
          'callout',
          'price_note',
          'callout_arrow',
          'comment',
          'signpost',
          'idea',
          'table',
        ];
        const defaultText =
          tool === 'text'
            ? 'Chart Text'
            : tool === 'note'
            ? 'Analysis Note'
            : tool === 'callout'
            ? 'Callout'
            : tool === 'idea'
            ? 'Trade Setup'
            : tool === 'table'
            ? `${symbol} Notes`
            : undefined;
        const created = createVectorDrawing(tool, symbol, pts, drawingDefaults, defaultText);
        onAddDrawing(created);
        if (textTools.includes(tool) || tool === 'image') {
          setSelectedDrawingId(created.id);
        }
      }
      finalizeAfterDraw(tool);
    },
    [drawingDefaults, finalizeAfterDraw, onAddDrawing, symbol]
  );

  // Canvas interactions when drawing tool, eraser, or Replay picking is active
  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const res = eventToChartPoint(e.clientX, e.clientY);
    if (!res) return;

    if (replayActive && replayPickingStart) {
      const idx = candles.findIndex((c) => c.time >= res.point.time);
      if (idx >= 20) {
        setReplayCursorIndex(idx + 1);
        setReplayPlaying(false);
      }
      setReplayPickingStart(false);
      return;
    }

    // Eraser tool: click any unlocked visible drawing to remove it
    if (activeTool === 'eraser') {
      const hit = hitTestDrawings(res.x, res.y, symbolDrawings, res.mapper);
      if (hit) {
        const target = symbolDrawings.find((d) => d.id === hit.drawingId);
        if (target && !target.locked) {
          onDeleteDrawing(target.id);
          if (selectedDrawingId === target.id) setSelectedDrawingId(null);
        }
      }
      return;
    }

    if (isCursorModeTool(activeTool)) return;

    const meta = getToolMeta(activeTool);

    if (meta.pointMode === 'freehand') {
      isFreehandDrawingRef.current = true;
      setFreehandPoints([res.point]);
      return;
    }

    if (meta.pointMode === '1') {
      if (activeTool === 'hline') {
        onAddDrawing({
          id: `hline-${Date.now()}`,
          type: 'hline',
          symbol,
          price: res.point.price,
          color: drawingDefaults.color,
          bgColor: drawingDefaults.bgColor,
          lineWidth: drawingDefaults.lineWidth,
          lineStyle: drawingDefaults.lineStyle,
          locked: false,
          hidden: false,
        });
        finalizeAfterDraw('hline');
        return;
      }
      if (activeTool === 'buy_analysis' || activeTool === 'sell_analysis') {
        const isBuy = activeTool === 'buy_analysis';
        const recent = displayedCandles.slice(-20);
        const avgRange =
          recent.length > 0
            ? recent.reduce((acc, c) => acc + Math.max(0, c.high - c.low), 0) / recent.length
            : res.point.price * 0.002;
        const risk = Math.max(avgRange * 2.2, Math.pow(10, -decimals) * 10);
        const stopLoss = Number(
          (isBuy ? res.point.price - risk : res.point.price + risk).toFixed(decimals)
        );
        const takeProfit = Number(
          (isBuy ? res.point.price + risk * 2 : res.point.price - risk * 2).toFixed(decimals)
        );
        const stepSec =
          displayedCandles.length > 1
            ? displayedCandles[1].time - displayedCandles[0].time
            : 3600;
        const posId = `pos-${Date.now()}`;

        onAddDrawing({
          id: posId,
          type: activeTool,
          symbol,
          direction: isBuy ? 'BUY' : 'SELL',
          entryTime: res.point.time,
          endTime: res.point.time + stepSec * 16,
          entryPrice: res.point.price,
          stopLoss,
          takeProfit,
          riskReward: 2.0,
          lotSize: 0.1,
          entryColor: '#facc15',
          slColor: '#ef4444',
          tpColor: '#22c55e',
          fillOpacity: 0.22,
          lineWidth: 2,
          lineStyle: 'solid',
          locked: false,
          hidden: false,
        });

        setSelectedDrawingId(posId);
        finalizeAfterDraw(activeTool);
        return;
      }

      commitPointsTool(activeTool, [res.point]);
      return;
    }

    if (meta.pointMode === 'polyline') {
      setPendingPoints((prev) => [...prev, res.point]);
      return;
    }

    const needed = getRequiredPoints(activeTool);
    const next = [...pendingPoints, res.point];
    if (next.length >= needed) {
      commitPointsTool(activeTool, next.slice(0, needed));
    } else {
      setPendingPoints(next);
    }
  };

  const handleOverlayMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isCursorModeTool(activeTool) || activeTool === 'eraser') return;
    const res = eventToChartPoint(e.clientX, e.clientY);
    if (!res) return;

    if (isFreehandDrawingRef.current) {
      setFreehandPoints((prev) => [...prev, res.point]);
    } else if (pendingPoints.length > 0) {
      setPreviewPoint(res.point);
    }
  };

  const handleOverlayMouseUp = () => {
    if (!isFreehandDrawingRef.current) return;
    isFreehandDrawingRef.current = false;
    if (
      (activeTool === 'brush' || activeTool === 'highlighter') &&
      freehandPoints.length >= 2
    ) {
      onAddDrawing(createVectorDrawing(activeTool, symbol, freehandPoints, drawingDefaults));
    }
    setFreehandPoints([]);
    if (!stayInDrawingMode) {
      setActiveTool('cursor');
    }
  };

  const handleOverlayDoubleClick = () => {
    if ((activeTool === 'polyline' || activeTool === 'path') && pendingPoints.length >= 2) {
      commitPointsTool(activeTool, pendingPoints);
    }
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setContextMenu(null);
    if ((!isCursorModeTool(activeTool) && !panMode) || (replayActive && replayPickingStart)) {
      return;
    }
    const res = eventToChartPoint(e.clientX, e.clientY);
    if (!res) return;

    // Right Price Scale drag tracking (keep overlay synced + reflect autoScale off)
    if (res.x > res.plotWidth && res.y <= res.plotHeight) {
      axisDragRef.current = {
        startY: e.clientY,
        autoScaleAtStart: chartSettings.autoScale,
      };
      return;
    }

    if (res.x > res.plotWidth || res.y > res.plotHeight) return;

    // In Pan Mode, always pan chart freely without accidentally moving drawings/positions
    if (!panMode) {
      const posHit = hitTestLivePositions(
        res.x,
        res.y,
        overlayCanvasRef.current,
        symbolOpenPositions,
        res.mapper,
        decimals,
        liveBid,
        liveAsk,
        livePosDragOverride
      );
      if (posHit) {
        const targetPos = symbolOpenPositions.find((p) => p.id === posHit.positionId);
        if (targetPos) {
          onSelectPosition(targetPos.id);
          if (posHit.kind === 'close') {
            const exitRef = targetPos.direction === 'BUY' ? liveBid : liveAsk;
            onClosePosition(targetPos.id, exitRef);
            showToast(`${t.demo.closePosition}: ${targetPos.direction} ${targetPos.symbol}`);
            return;
          }
          if (posHit.kind === 'tp' || posHit.kind === 'entry_tp_btn') {
            livePosDragRef.current = {positionId: targetPos.id, field: 'tp'};
            chartRef.current?.applyOptions({handleScroll: {pressedMouseMove: false}});
            return;
          }
          if (posHit.kind === 'sl' || posHit.kind === 'entry_sl_btn') {
            livePosDragRef.current = {positionId: targetPos.id, field: 'sl'};
            chartRef.current?.applyOptions({handleScroll: {pressedMouseMove: false}});
            return;
          }
          return;
        }
      }

      const hit = hitTestDrawings(res.x, res.y, symbolDrawings, res.mapper);
      if (hit) {
        setSelectedDrawingId(hit.drawingId);
        const found = symbolDrawings.find((d) => d.id === hit.drawingId);
        if (found && !found.locked) {
          dragSessionRef.current = {
            original: found,
            anchorIndex: hit.anchorIndex,
            startPt: res.point,
          };
          chartRef.current?.applyOptions({
            handleScroll: {pressedMouseMove: false},
          });
        }
        return;
      } else if (selectedDrawingId) {
        setSelectedDrawingId(null);
      }
    }

    // Start background chart horizontal + vertical pan tracking
    const chart = chartRef.current;
    bgPanSessionRef.current = {
      startY: e.clientY,
      plotHeight: res.plotHeight,
      startRange: chart ? getCurrentPriceRange(chart, displayedCandles, indicators) : null,
      autoScaleAtStart: chartSettings.autoScale,
      didPanVertically: false,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const posDrag = livePosDragRef.current;
    if (posDrag) {
      const res = eventToChartPoint(e.clientX, e.clientY);
      if (!res) return;
      const targetPos = symbolOpenPositions.find((p) => p.id === posDrag.positionId);
      if (!targetPos) return;
      const isBuy = targetPos.direction === 'BUY';
      const minStep = Math.pow(10, -decimals);
      const raw = Number(res.point.price.toFixed(decimals));
      if (posDrag.field === 'tp') {
        const clampedTP = isBuy
          ? Math.max(Number((targetPos.entryPrice + minStep).toFixed(decimals)), raw)
          : Math.min(Number((targetPos.entryPrice - minStep).toFixed(decimals)), raw);
        setLivePosDragOverride({positionId: targetPos.id, takeProfit: clampedTP});
      } else {
        const clampedSL = isBuy
          ? Math.min(Number((targetPos.entryPrice - minStep).toFixed(decimals)), raw)
          : Math.max(Number((targetPos.entryPrice + minStep).toFixed(decimals)), raw);
        setLivePosDragOverride({positionId: targetPos.id, stopLoss: clampedSL});
      }
      return;
    }

    const session = dragSessionRef.current;
    if (session) {
      const res = eventToChartPoint(e.clientX, e.clientY);
      if (!res) return;

      if (session.anchorIndex !== null) {
        setDragPreviewDrawing(
          updateDrawingAnchorPoint(session.original, session.anchorIndex, res.point)
        );
      } else {
        const dTime = res.point.time - session.startPt.time;
        const dPrice = res.point.price - session.startPt.price;
        setDragPreviewDrawing(translateDrawingByDelta(session.original, dTime, dPrice));
      }
      return;
    }

    // Sync canvas overlay when dragging right price scale
    if (axisDragRef.current) {
      if (axisDragRef.current.autoScaleAtStart && Math.abs(e.clientY - axisDragRef.current.startY) > 4) {
        axisDragRef.current.autoScaleAtStart = false;
        onUpdateChartSettings({...chartSettings, autoScale: false});
      }
      requestAnimationFrame(() => drawOverlay());
      return;
    }

    // Background horizontal + vertical panning
    const bgPan = bgPanSessionRef.current;
    if (bgPan && chartRef.current) {
      const dy = e.clientY - bgPan.startY;
      const threshold = panMode ? 2 : 7;
      if (bgPan.autoScaleAtStart && bgPan.startRange && (bgPan.didPanVertically || Math.abs(dy) >= threshold)) {
        if (!bgPan.didPanVertically) {
          bgPan.didPanVertically = true;
          chartRef.current.priceScale('right').setAutoScale(false);
          onUpdateChartSettings({...chartSettings, autoScale: false});
        }
        const span = bgPan.startRange.to - bgPan.startRange.from;
        const dPrice = (dy / Math.max(1, bgPan.plotHeight)) * span;
        chartRef.current.priceScale('right').setVisibleRange({
          from: bgPan.startRange.from + dPrice,
          to: bgPan.startRange.to + dPrice,
        });
      }
      requestAnimationFrame(() => drawOverlay());
      return;
    }

    // Hover cursor feedback over Live Position TP/SL lines & Drawing handles
    if (isCursorModeTool(activeTool) && !panMode) {
      const res = eventToChartPoint(e.clientX, e.clientY);
      if (res && res.x <= res.plotWidth && res.y <= res.plotHeight) {
        const posHit = hitTestLivePositions(
          res.x,
          res.y,
          overlayCanvasRef.current,
          symbolOpenPositions,
          res.mapper,
          decimals,
          liveBid,
          liveAsk,
          livePosDragOverride
        );
        if (posHit) {
          if (
            posHit.kind === 'tp' ||
            posHit.kind === 'sl' ||
            posHit.kind === 'entry_tp_btn' ||
            posHit.kind === 'entry_sl_btn'
          ) {
            setHoverCursor('cursor-ns-resize');
          } else {
            setHoverCursor('cursor-pointer');
          }
          return;
        }

        const hit = hitTestDrawings(res.x, res.y, symbolDrawings, res.mapper);
        if (hit) {
          const target = symbolDrawings.find((d) => d.id === hit.drawingId);
          if (target && (target.type === 'buy_analysis' || target.type === 'sell_analysis')) {
            if (hit.anchorIndex === 0 || hit.anchorIndex === 1 || hit.anchorIndex === 2) {
              setHoverCursor('cursor-ns-resize');
              return;
            }
            if (hit.anchorIndex === 5 || hit.anchorIndex === 6) {
              setHoverCursor('cursor-ew-resize');
              return;
            }
            setHoverCursor('cursor-move');
            return;
          }
          setHoverCursor('cursor-pointer');
          return;
        }
      }
      if (hoverCursor) setHoverCursor(null);
    } else if (hoverCursor) {
      setHoverCursor(null);
    }
  };

  const handleViewportPointerUp = () => {
    axisDragRef.current = null;
    bgPanSessionRef.current = null;

    const posDrag = livePosDragRef.current;
    if (posDrag) {
      livePosDragRef.current = null;
      chartRef.current?.applyOptions({
        handleScroll: {pressedMouseMove: true},
      });
      if (livePosDragOverride && livePosDragOverride.positionId === posDrag.positionId) {
        const targetPos = symbolOpenPositions.find((p) => p.id === posDrag.positionId);
        if (targetPos) {
          const nextSL = livePosDragOverride.stopLoss ?? targetPos.stopLoss;
          const nextTP = livePosDragOverride.takeProfit ?? targetPos.takeProfit;
          onModifySlTp(targetPos.id, nextSL, nextTP);
        }
      }
      setLivePosDragOverride(null);
    }

    const session = dragSessionRef.current;
    if (!session) return;
    dragSessionRef.current = null;
    chartRef.current?.applyOptions({
      handleScroll: {pressedMouseMove: true},
    });
    if (dragPreviewDrawing) {
      onUpdateDrawing(dragPreviewDrawing);
      setDragPreviewDrawing(null);
    }
  };

  const handleViewportDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((!isCursorModeTool(activeTool) && !panMode) || (replayActive && replayPickingStart)) return;
    const res = eventToChartPoint(e.clientX, e.clientY);
    if (!res) return;

    // Double-click right price scale -> Auto Scale
    if (res.x > res.plotWidth && res.y <= res.plotHeight) {
      if (chartRef.current) {
        chartRef.current.priceScale('right').setAutoScale(true);
        chartRef.current.priceScale('right').applyOptions({autoScale: true});
        onUpdateChartSettings({...chartSettings, autoScale: true});
        requestAnimationFrame(() => drawOverlay());
      }
      return;
    }

    if (res.x > res.plotWidth || res.y > res.plotHeight) return;

    if (!panMode) {
      const hit = hitTestDrawings(res.x, res.y, symbolDrawings, res.mapper);
      if (hit) {
        setSelectedDrawingId(hit.drawingId);
        setSettingsModalDrawingId(hit.drawingId);
        return;
      }
    }

    // Double-click chart background -> Reset / Fit View
    if (chartRef.current) {
      fitAllChartData(chartRef.current, displayedCandles, indicators, () => {
        onUpdateChartSettings({...chartSettings, autoScale: true});
      });
      requestAnimationFrame(() => drawOverlay());
    }
  };

  const handleViewportContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const res = eventToChartPoint(e.clientX, e.clientY);
    let targetDrawing: ChartDrawing | null = null;
    if (res && res.x <= res.plotWidth && res.y <= res.plotHeight) {
      const hit = hitTestDrawings(res.x, res.y, symbolDrawings, res.mapper);
      if (hit) {
        targetDrawing = symbolDrawings.find((d) => d.id === hit.drawingId) ?? null;
        if (targetDrawing) setSelectedDrawingId(targetDrawing.id);
      }
    }
    if (!targetDrawing && !symbolDrawings.length) return;
    setContextMenu({x: e.clientX, y: e.clientY, drawing: targetDrawing});
  };

  const handleInstantBuyOrSell = (dir: 'BUY' | 'SELL') => {
    const entryPrice = dir === 'BUY' ? liveAsk : liveBid;
    if (entryPrice <= 0) return;

    const safeLot = Math.min(50, Math.max(0.01, Number(quickLot.toFixed(2))));
    const requiredMargin = computeRequiredMargin(symbol, safeLot, entryPrice);
    if (requiredMargin > demoFreeMargin) {
      onOpenSideOrderPanel(dir);
      showToast(t.demo.orderPanel.insufficientMargin);
      return;
    }

    const recent = displayedCandles.slice(-20);
    const avgRange =
      recent.length > 0
        ? recent.reduce((acc, c) => acc + Math.max(0, c.high - c.low), 0) / recent.length
        : entryPrice * 0.003;
    const riskDist = Math.max(avgRange * 2.2, Math.pow(10, -decimals) * 15);
    const stopLoss = Number(
      (dir === 'BUY' ? entryPrice - riskDist : entryPrice + riskDist).toFixed(decimals)
    );
    const takeProfit = Number(
      (dir === 'BUY' ? entryPrice + riskDist * 2 : entryPrice - riskDist * 2).toFixed(decimals)
    );
    const estProfit = Math.max(
      0,
      computeEstimatedPnL(symbol, dir, entryPrice, takeProfit, safeLot)
    );
    const estLoss = Math.abs(
      Math.min(0, computeEstimatedPnL(symbol, dir, entryPrice, stopLoss, safeLot))
    );
    const riskPercent =
      demoBalance > 0 ? Number(((estLoss / demoBalance) * 100).toFixed(2)) : 0;

    onSubmitDemoOrder({
      symbol,
      orderType: 'market',
      direction: dir,
      entryPrice: Number(entryPrice.toFixed(decimals)),
      stopLoss,
      takeProfit,
      lotSize: safeLot,
      riskPercent,
      estimatedProfit: estProfit,
      estimatedLoss: estLoss,
      requiredMargin,
      riskReward: 2.0,
      dataSource,
      drawOnChart: false,
    });

    showToast(`${t.demo.orderPanel.orderConfirmed}: ${dir} ${symbol} (${safeLot.toFixed(2)})`);
  };

  const handleTakeScreenshot = () => {
    const chart = chartRef.current;
    const overlay = overlayCanvasRef.current;
    if (!chart) return;

    const baseCanvas = chart.takeScreenshot(true, false);
    const out = document.createElement('canvas');
    out.width = baseCanvas.width;
    out.height = baseCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(baseCanvas, 0, 0);
    if (overlay) {
      ctx.drawImage(overlay, 0, 0, baseCanvas.width, baseCanvas.height);
    }

    ctx.fillStyle = 'rgba(7, 13, 28, 0.85)';
    ctx.fillRect(14, 14, 290, 26);
    ctx.fillStyle = '#f3c64f';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`SMART BULLION FX Â· ${symbol} Â· ${timeframe.toUpperCase()}`, 22, 31);

    const url = out.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `smart-bullion-fx-${symbol.toLowerCase()}-${timeframe}.png`;
    link.href = url;
    link.click();
    showToast('Screenshot exported (PNG)');
  };

  const handleToggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen unavailable in embedded preview');
    }
  };

  const handleFitAllData = () => {
    if (!chartRef.current) return;
    fitAllChartData(chartRef.current, displayedCandles, indicators, () => {
      onUpdateChartSettings({...chartSettings, autoScale: true});
    });
  };

  const handleFitVisibleData = () => {
    if (!chartRef.current) return;
    fitVisibleChartData(chartRef.current, displayedCandles, indicators, () => {
      onUpdateChartSettings({...chartSettings, autoScale: true});
    });
  };

  const handleFitPriceScale = () => {
    if (!chartRef.current) return;
    chartRef.current.priceScale('right').setAutoScale(true);
    chartRef.current.priceScale('right').applyOptions({autoScale: true});
    onUpdateChartSettings({...chartSettings, autoScale: true});
  };

  const handleResetZoom = () => {
    if (!chartRef.current) return;
    applyDefaultViewport(chartRef.current, displayedCandles.length, () => {
      onUpdateChartSettings({...chartSettings, autoScale: true});
    });
  };

  const handleRestoreDefaultView = () => {
    onResetChartSettings();
    if (chartRef.current) {
      applyDefaultViewport(chartRef.current, displayedCandles.length);
    }
  };

  const handleSaveLayoutQuick = () => {
    const name = `${symbol} ${timeframe.toUpperCase()} (${new Date().toLocaleTimeString()})`;
    onSaveNamedLayout(name);
    showToast(t.toolbar.layoutSavedToast);
  };

  const htfHiddenNotice =
    (indicators.sessions || indicators.killzones) && isHigherTimeframe(timeframe);

  const canvasInteractive =
    !isCursorModeTool(activeTool) || (replayActive && replayPickingStart);
  const activeToolMeta = getToolMeta(activeTool);

  const activeToolHint = useMemo(() => {
    if (isCursorModeTool(activeTool)) return '';
    if (activeTool === 'eraser') return t.drawingStudio.hints.eraser;
    if (activeToolMeta.pointMode === 'freehand') return t.drawingStudio.hints.freehand;
    if (activeToolMeta.pointMode === 'polyline') return t.drawingStudio.hints.clickMulti;
    if (activeToolMeta.pointMode === '1') return t.drawingStudio.hints.clickOne;
    if (activeToolMeta.pointMode === '3') return t.drawingStudio.hints.clickThree;
    if (activeToolMeta.pointMode === '4') return t.drawingStudio.hints.waveAbc;
    if (activeToolMeta.pointMode === '6') return t.drawingStudio.hints.waveImpulse;
    return t.drawingStudio.hints.clickTwo;
  }, [activeTool, activeToolMeta.pointMode, t]);

  const cursorClass = panMode
    ? 'cursor-grab active:cursor-grabbing'
    : hoverCursor
    ? hoverCursor
    : activeTool === 'cursor_dot'
    ? 'cursor-cell'
    : activeTool === 'cursor_arrow'
    ? 'cursor-default'
    : activeTool === 'eraser'
    ? 'cursor-not-allowed'
    : 'cursor-crosshair';

  const handleOpenDemoFromPosition = (pos: PositionAnalysisDrawing) => {
    onOpenSideOrderPanel(pos.direction, {
      entryPrice: pos.entryPrice,
      stopLoss: pos.stopLoss,
      takeProfit: pos.takeProfit,
      lotSize: pos.lotSize ?? 0.1,
    });
  };

  return (
    <div
      ref={wrapperRef}
      className="flex flex-col flex-1 h-full min-w-0 min-h-0 bg-[#060b16] border border-[#1b294a] rounded-lg overflow-hidden relative"
    >
      {/* Top Chart Toolbar */}
      <TopChartToolbar
        symbol={symbol}
        quote={quote}
        dataSource={dataSource}
        timeframe={timeframe}
        onTimeframeChange={onTimeframeChange}
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
        activeIndicatorCount={activeIndicatorCount}
        activeAlertCount={activeAlertCount}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
        onOpenSymbols={() => setSymbolsOpen(true)}
        onOpenIndicators={() => setIndicatorsOpen(true)}
        onOpenAlerts={() => setAlertsOpen(true)}
        onSaveLayout={handleSaveLayoutQuick}
        onTakeScreenshot={handleTakeScreenshot}
        onOpenSettings={() => setSettingsOpen(true)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onFitChart={handleFitAllData}
        onResetView={handleRestoreDefaultView}
        showQuickBuySell={showQuickBuySell}
        onToggleQuickBuySell={() => setShowQuickBuySell((v) => !v)}
        onQuickBuy={() => handleInstantBuyOrSell('BUY')}
        onQuickSell={() => handleInstantBuyOrSell('SELL')}
        onClearDrawings={onClearDrawings}
        replayActive={replayActive}
        replayPickingStart={replayPickingStart}
        replayPlaying={replayPlaying}
        replaySpeed={replaySpeed}
        replayCursorIndex={replayCursorIndex}
        replayTotalBars={candles.length}
        onToggleReplay={() => {
          setReplayActive((v) => !v);
          setReplayPlaying(false);
          setReplayPickingStart(false);
        }}
        onStartPickReplayBar={() => setReplayPickingStart((v) => !v)}
        onToggleReplayPlay={() => setReplayPlaying((v) => !v)}
        onStepReplayForward={() =>
          setReplayCursorIndex((idx) => Math.min(candles.length, idx + 1))
        }
        onChangeReplaySpeed={setReplaySpeed}
        onScrubReplay={(idx) => {
          setReplayPlaying(false);
          setReplayCursorIndex(idx);
        }}
        t={t}
      />

      {/* Drawing Properties Inspector Bar (when a drawing is selected) */}
      {selectedDrawing && (
        <DrawingPropertiesBar
          drawing={selectedDrawing}
          decimals={decimals}
          onUpdateDrawing={(updated) => onUpdateDrawing(updated)}
          onDuplicateDrawing={(d) => onDuplicateDrawing(d)}
          onDeleteDrawing={(id) => {
            onDeleteDrawing(id);
            setSelectedDrawingId(null);
          }}
          onSaveAsDefaults={(style) => {
            onSaveDrawingDefaults(style);
            showToast(t.drawingStudio.props.defaultsSaved);
          }}
          onOpenSettingsModal={() => setSettingsModalDrawingId(selectedDrawing.id)}
          onOpenDemoFromPosition={handleOpenDemoFromPosition}
          onCloseSelection={() => setSelectedDrawingId(null)}
          t={t}
        />
      )}

      {/* Main Chart + Left Categorized Drawing Toolbar */}
      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        {chartSettings.showLeftToolbar && (
          <LeftDrawingToolbar
            activeTool={activeTool}
            onSelectTool={handleSelectTool}
            favoriteTools={favoriteDrawingTools}
            onToggleFavoriteTool={onToggleFavoriteDrawingTool}
            recentTools={recentDrawingTools}
            stayInDrawingMode={stayInDrawingMode}
            onToggleStayInDrawingMode={() => setStayInDrawingMode((v) => !v)}
            allLocked={allLocked}
            onToggleLockAll={() => onLockAllDrawings(!allLocked)}
            allHidden={allHidden}
            onToggleHideAll={() => onHideAllDrawings(!allHidden)}
            isCollapsed={isLeftToolbarCollapsed}
            onToggleCollapse={() => setIsLeftToolbarCollapsed((v) => !v)}
            onClearDrawings={() => {
              setPendingPoints([]);
              setSelectedDrawingId(null);
              onClearDrawings();
            }}
            t={t}
          />
        )}

        {/* Chart Canvas Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onDoubleClick={handleViewportDoubleClick}
          onContextMenu={handleViewportContextMenu}
          className={`relative flex-1 min-w-0 min-h-0 h-full ${cursorClass}`}
        >
          {/* Upper-Left Overlay: OHLCV Info + Visible BUY & SELL Demo Buttons */}
          <div className="pointer-events-none absolute top-2.5 left-3 z-20 flex flex-col gap-1.5">
            {displayCandle && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums bg-[#060b16]/88 px-2.5 py-1 rounded border border-[#1b294a]/75">
                <span className="font-display font-bold text-[#f3c64f]">{symbol}</span>
                <span
                  className={
                    dataSource === 'real' ? 'text-[#4ade80]' : dataSource === 'indicative' ? 'text-[#22d3ee]' : 'text-[#f3c64f]'
                  }
                >
                  {dataSource === 'real' ? t.common.realMarketData : dataSource === 'indicative' ? 'Indicative · OTC' : t.common.simulatedFeed}
                </span>
                <span className="text-slate-400">
                  {t.chart.ohlc.open}{' '}
                  <span className="text-slate-100">{displayCandle.open.toFixed(decimals)}</span>
                </span>
                <span className="text-slate-400">
                  {t.chart.ohlc.high}{' '}
                  <span className="text-[#4ade80]">{displayCandle.high.toFixed(decimals)}</span>
                </span>
                <span className="text-slate-400">
                  {t.chart.ohlc.low}{' '}
                  <span className="text-[#f87171]">{displayCandle.low.toFixed(decimals)}</span>
                </span>
                <span className="text-slate-400">
                  {t.chart.ohlc.close}{' '}
                  <span className="text-slate-100">{displayCandle.close.toFixed(decimals)}</span>
                </span>
              </div>
            )}

            {/* Upper-Left Compact TradingView-Style SELL | Lot | BUY Strip + Side Order Panel Trigger */}
            {showQuickBuySell && (
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-stretch rounded-md overflow-hidden border border-[#1b294a] bg-[#070d1c]/95 shadow-lg">
                  <button
                    type="button"
                    onClick={() => handleInstantBuyOrSell('SELL')}
                    className="flex flex-col items-start px-2.5 py-1 bg-[#dc2626] hover:bg-[#b91c1c] text-white transition-colors cursor-pointer"
                  >
                    <span className="text-[8.5px] font-bold tracking-wider leading-none opacity-90">
                      SELL
                    </span>
                    <span className="font-mono text-[11px] font-bold tabular-nums leading-tight mt-0.5">
                      {liveBid.toFixed(decimals)}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 px-1.5 bg-[#040711]/95 border-x border-[#1b294a]">
                    <button
                      type="button"
                      onClick={() =>
                        setQuickLot((v) => Math.max(0.01, Number((v - 0.01).toFixed(2))))
                      }
                      aria-label="Decrease lot"
                      className="p-0.5 text-slate-400 hover:text-[#f3c64f] cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <input
                      type="number"
                      min={0.01}
                      max={50}
                      step={0.01}
                      value={quickLot}
                      onChange={(e) =>
                        setQuickLot(Math.min(50, Math.max(0.01, Number(e.target.value) || 0.01)))
                      }
                      aria-label={t.chart.lotSize}
                      className="w-10 bg-transparent text-center font-mono text-[11px] font-semibold text-slate-100 tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuickLot((v) => Math.min(50, Number((v + 0.01).toFixed(2))))
                      }
                      aria-label="Increase lot"
                      className="p-0.5 text-slate-400 hover:text-[#f3c64f] cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleInstantBuyOrSell('BUY')}
                    className="flex flex-col items-end px-2.5 py-1 bg-[#16a34a] hover:bg-[#15803d] text-white transition-colors cursor-pointer"
                  >
                    <span className="text-[8.5px] font-bold tracking-wider leading-none opacity-90">
                      BUY
                    </span>
                    <span className="font-mono text-[11px] font-bold tabular-nums leading-tight mt-0.5">
                      {liveAsk.toFixed(decimals)}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSideOrderPanel('BUY', null)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#070d1c]/95 hover:bg-[#111c36] border border-[#1b294a] hover:border-[#d4af37]/70 text-[10px] font-semibold text-slate-200 cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#f3c64f]" />
                  <span>{t.demo.orderPanel.openTicket}</span>
                </button>

                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded bg-[#070d1c]/90 border border-[#1b294a] text-[10px] font-semibold text-slate-300">
                  <ShieldCheck className="w-3 h-3 text-[#4ade80]" />
                  <span>{t.demo.badge}</span>
                </span>
              </div>
            )}

            {htfHiddenNotice && (
              <div className="text-[11px] text-[#f3c64f]/90 bg-[#070d1c]/90 px-2.5 py-0.5 rounded border border-[#1b294a]">
                {t.chart.sessionsHiddenHtf}
              </div>
            )}

            {replayPickingStart && (
              <div className="text-[11px] text-[#040711] font-semibold bg-[#f3c64f] px-2.5 py-1 rounded">
                {t.replayBar.pickingHint}
              </div>
            )}

            {!replayPickingStart && !isCursorModeTool(activeTool) && (
              <div className="pointer-events-auto flex items-center gap-2 text-[11px] text-slate-200 bg-[#0c1428]/95 px-2.5 py-1 rounded border border-[#d4af37]/60">
                <span className="font-semibold text-[#f3c64f]">
                  {t.drawingStudio.tools[activeTool]}:
                </span>
                <span>{activeToolHint}</span>
                {getRequiredPoints(activeTool) > 1 && (
                  <span className="font-mono text-[#f3c64f]">
                    ({pendingPoints.length}/{getRequiredPoints(activeTool)})
                  </span>
                )}
                {(activeTool === 'polyline' || activeTool === 'path') &&
                  pendingPoints.length >= 2 && (
                    <button
                      onClick={() => commitPointsTool(activeTool, pendingPoints)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16a34a] text-white font-semibold cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>{t.drawingStudio.hints.finishBtn}</span>
                    </button>
                  )}
                <button
                  onClick={() => handleSelectTool('cursor')}
                  className="inline-flex items-center gap-0.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>{t.drawingStudio.hints.cancelBtn}</span>
                </button>
              </div>
            )}
          </div>

          {toastMsg && (
            <div className="pointer-events-none absolute top-3 right-20 z-30 bg-[#0c1428] border border-[#d4af37] text-[#f3c64f] text-xs font-medium px-3 py-1.5 rounded shadow-lg">
              {toastMsg}
            </div>
          )}

          {loading && candles.length === 0 && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#060b16]/85 text-xs text-slate-300">
              {t.common.loading}
            </div>
          )}

          <div ref={chartContainerRef} className="w-full h-full" />

          <canvas
            ref={overlayCanvasRef}
            onMouseDown={handleOverlayMouseDown}
            onMouseMove={handleOverlayMouseMove}
            onMouseUp={handleOverlayMouseUp}
            onDoubleClick={handleOverlayDoubleClick}
            className={`absolute inset-0 w-full h-full z-10 ${
              canvasInteractive ? `pointer-events-auto ${cursorClass}` : 'pointer-events-none'
            }`}
          />

          {/* Compact Floating Draggable & Minimizable Chart Navigation Panel */}
          <FloatingNavPanel
            containerRef={viewportRef}
            autoScale={chartSettings.autoScale}
            panMode={panMode}
            isFullscreen={isFullscreen}
            onZoomIn={() => {
              if (chartRef.current) {
                zoomHorizontal(chartRef.current, 0.78);
                requestAnimationFrame(() => drawOverlay());
              }
            }}
            onZoomOut={() => {
              if (chartRef.current) {
                zoomHorizontal(chartRef.current, 1.28);
                requestAnimationFrame(() => drawOverlay());
              }
            }}
            onFitChart={handleFitAllData}
            onToggleAutoScale={() => {
              const next = !chartSettings.autoScale;
              chartRef.current?.priceScale('right').setAutoScale(next);
              chartRef.current?.priceScale('right').applyOptions({autoScale: next});
              onUpdateChartSettings({...chartSettings, autoScale: next});
              requestAnimationFrame(() => drawOverlay());
            }}
            onResetView={handleRestoreDefaultView}
            onTogglePanMode={() => {
              setPanMode((v) => !v);
              setActiveTool('cursor');
            }}
            onToggleFullscreen={handleToggleFullscreen}
            t={t}
          />
        </div>
      </div>

      {/* Dedicated Advanced Zoom & Fit All Control Bar */}
      {chartSettings.showZoomBar && (
        <ChartZoomBar
          autoScale={chartSettings.autoScale}
          panMode={panMode}
          isFullscreen={isFullscreen}
          onZoomIn={() => {
            if (chartRef.current) zoomHorizontal(chartRef.current, 0.78);
          }}
          onZoomOut={() => {
            if (chartRef.current) zoomHorizontal(chartRef.current, 1.28);
          }}
          onHorzZoomIn={() => {
            if (chartRef.current) zoomHorizontal(chartRef.current, 0.8);
          }}
          onHorzZoomOut={() => {
            if (chartRef.current) zoomHorizontal(chartRef.current, 1.25);
          }}
          onVertZoomIn={() => {
            if (chartRef.current) {
              zoomVertical(chartRef.current, displayedCandles, indicators, 0.8, () => {
                if (chartSettings.autoScale) {
                  onUpdateChartSettings({...chartSettings, autoScale: false});
                }
              });
            }
          }}
          onVertZoomOut={() => {
            if (chartRef.current) {
              zoomVertical(chartRef.current, displayedCandles, indicators, 1.25, () => {
                if (chartSettings.autoScale) {
                  onUpdateChartSettings({...chartSettings, autoScale: false});
                }
              });
            }
          }}
          onTogglePanMode={() => {
            setPanMode((v) => !v);
            setActiveTool('cursor');
          }}
          onToggleAutoScale={() => {
            const next = !chartSettings.autoScale;
            chartRef.current?.priceScale('right').setAutoScale(next);
            chartRef.current?.priceScale('right').applyOptions({autoScale: next});
            onUpdateChartSettings({...chartSettings, autoScale: next});
          }}
          onFitAllData={handleFitAllData}
          onFitVisibleData={handleFitVisibleData}
          onFitPriceScale={handleFitPriceScale}
          onCenterCurrentPrice={() => {
            if (chartRef.current) {
              centerCurrentPrice(chartRef.current, displayedCandles, indicators, () => {
                if (chartSettings.autoScale) {
                  onUpdateChartSettings({...chartSettings, autoScale: false});
                }
              });
            }
          }}
          onResetZoom={handleResetZoom}
          onRestoreDefaultView={handleRestoreDefaultView}
          onToggleFullscreen={handleToggleFullscreen}
          t={t}
        />
      )}

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <DrawingContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          drawing={contextMenu.drawing}
          hasAnyDrawings={symbolDrawings.length > 0}
          onClose={() => setContextMenu(null)}
          onEdit={(d) => {
            setSelectedDrawingId(d.id);
            setSettingsModalDrawingId(d.id);
          }}
          onDuplicate={onDuplicateDrawing}
          onToggleLock={(d) => onUpdateDrawing({...d, locked: !d.locked})}
          onToggleHide={(d) => onUpdateDrawing({...d, hidden: !d.hidden})}
          onBringForward={(id) => onReorderDrawing(id, 'forward')}
          onSendBackward={(id) => onReorderDrawing(id, 'backward')}
          onDeleteSelected={(id) => {
            onDeleteDrawing(id);
            if (selectedDrawingId === id) setSelectedDrawingId(null);
          }}
          onDeleteAll={() => {
            onClearDrawings();
            setSelectedDrawingId(null);
          }}
          t={t}
        />
      )}

      {/* Dedicated Drawing Settings Modal */}
      <DrawingSettingsModal
        drawing={settingsModalDrawing}
        decimals={decimals}
        onClose={() => setSettingsModalDrawingId(null)}
        onUpdateDrawing={onUpdateDrawing}
        onSaveAsDefaults={(style) => {
          onSaveDrawingDefaults(style);
          showToast(t.drawingStudio.props.defaultsSaved);
        }}
        onDeleteDrawing={(id) => {
          onDeleteDrawing(id);
          setSelectedDrawingId(null);
        }}
        onOpenDemoFromPosition={handleOpenDemoFromPosition}
        t={t}
      />

      {/* Toolbar Modals */}
      <SymbolSelectorModal
        isOpen={symbolsOpen}
        onClose={() => setSymbolsOpen(false)}
        activeSymbol={symbol}
        quotes={quotes}
        catalog={catalog}
        onSelectSymbol={onSelectSymbol}
        onAddSymbol={onAddSymbol}
        t={t}
      />

      <IndicatorsModal
        isOpen={indicatorsOpen}
        onClose={() => setIndicatorsOpen(false)}
        indicators={indicators}
        onToggleIndicator={onToggleIndicator}
        favorites={favoriteIndicators}
        onToggleFavorite={onToggleFavoriteIndicator}
        recentIndicators={recentIndicators}
        customIndicators={customIndicators}
        onAddCustomIndicator={onAddCustomIndicator}
        onToggleCustomIndicator={onToggleCustomIndicator}
        onDeleteCustomIndicator={onDeleteCustomIndicator}
        t={t}
      />

      <AlertsModal
        isOpen={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        symbol={symbol}
        currentPrice={quote?.price ?? latestCandle?.close ?? 0}
        decimals={decimals}
        drawings={drawings}
        alerts={alerts}
        onCreateAlert={onCreateAlert}
        onToggleAlert={onToggleAlert}
        onDeleteAlert={onDeleteAlert}
        t={t}
      />

      <ChartSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={chartSettings}
        onUpdateSettings={onUpdateChartSettings}
        onResetDefaults={onResetChartSettings}
        savedLayouts={savedLayouts}
        onSaveNamedLayout={onSaveNamedLayout}
        onLoadLayout={onLoadLayout}
        onDeleteLayout={onDeleteLayout}
        savedTemplates={savedTemplates}
        onSaveTemplate={onSaveTemplate}
        onLoadTemplate={onLoadTemplate}
        onDeleteTemplate={onDeleteTemplate}
        t={t}
      />
    </div>
  );
};

