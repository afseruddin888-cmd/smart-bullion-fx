import {useCallback, useEffect, useMemo, useState} from 'react';
import {PanelRightOpen} from 'lucide-react';
import {ChartWorkspace} from './chart/ChartWorkspace';
import {DEFAULT_DRAWING_STYLE, isVectorDrawing} from './chart/drawings/toolRegistry';
import {TopBar, type ActiveTab} from './components/TopBar';
import type {OrderDraftPreview} from './chart/livePositionOverlay';
import {PlatformOverview} from './features/dashboard/PlatformOverview';
import type {DemoOrderPrefill, SubmittedDemoOrder} from './features/demo/DemoOrderModal';
import {VirtualDemoPanel} from './features/demo/VirtualDemoPanel';
import {
  computeDemoAccountMetrics,
  computeLivePnL,
  computeRequiredMargin,
} from './features/demo/demoMath';
import {RightSideDock} from './features/marketWatch/RightSideDock';
import {MarketNewsBriefs} from './features/news/MarketNewsBriefs';
import {getDictionary, getLocaleDirection, type SupportedLocale} from './i18n';
import {calculateEMA, calculateRSI} from './indicators/calculations';
import {
  fetchEconomicCalendar,
  fetchMarketCandles,
  fetchMarketNews,
  fetchMarketQuotes,
} from './services/marketApi';
import type {
  AppNotificationItem,
  CandlePoint,
  ChartAlert,
  ChartAppearanceSettings,
  ChartDrawing,
  ChartType,
  CustomUserIndicator,
  DataSourceType,
  DemoUserProfile,
  DrawingStyleConfig,
  DrawingToolType,
  EconomicEventItem,
  IndicatorSettings,
  MarketInstrument,
  MarketNewsItem,
  MarketQuote,
  PendingDemoOrder,
  RightPanelTab,
  SavedChartLayout,
  SavedChartTemplate,
  Timeframe,
  UserWatchlist,
  VirtualDemoPosition,
  WatchlistViewMode,
} from './types/market';

const STORAGE_KEYS = {
  locale: 'sbfx_locale',
  symbol: 'sbfx_symbol',
  extraSymbols: 'sbfx_extra_symbols',
  watchlists: 'sbfx_watchlists',
  activeWatchlistId: 'sbfx_active_watchlist',
  watchlistViewMode: 'sbfx_watchlist_view',
  rightTab: 'sbfx_right_tab',
  rightCollapsed: 'sbfx_right_collapsed',
  timeframe: 'sbfx_timeframe',
  chartType: 'sbfx_chart_type',
  indicators: 'sbfx_indicators',
  favoriteIndicators: 'sbfx_fav_indicators',
  recentIndicators: 'sbfx_recent_indicators',
  customIndicators: 'sbfx_custom_indicators',
  drawings: 'sbfx_drawings',
  alerts: 'sbfx_alerts',
  notifications: 'sbfx_notifications',
  chartSettings: 'sbfx_chart_settings',
  savedLayouts: 'sbfx_saved_layouts',
  savedTemplates: 'sbfx_saved_templates',
  demoBalance: 'sbfx_demo_balance',
  demoPositions: 'sbfx_demo_positions',
  demoProfiles: 'sbfx_demo_profiles_v2',
  activeProfileId: 'sbfx_active_demo_profile',
  favoriteDrawingTools: 'sbfx_fav_drawing_tools',
  recentDrawingTools: 'sbfx_recent_drawing_tools',
  drawingDefaults: 'sbfx_drawing_defaults',
};

const DEFAULT_WATCHLISTS: UserWatchlist[] = [
  {
    id: 'wl-main',
    name: 'Global Markets',
    symbols: [
      'XAUUSD',
      'XAGUSD',
      'EURUSD',
      'GBPUSD',
      'USDJPY',
      'USDCHF',
      'AUDUSD',
      'USDCAD',
      'NZDUSD',
      'BTCUSD',
      'ETHUSD',
    ],
  },
  {
    id: 'wl-bullion-crypto',
    name: 'Bullion & Crypto',
    symbols: ['XAUUSD', 'XAGUSD', 'BTCUSD', 'ETHUSD'],
  },
];

const DEFAULT_INDICATORS: IndicatorSettings = {
  ema20: true,
  ema50: true,
  sma200: false,
  bollinger: false,
  rsi14: false,
  volume: true,
  sessions: true,
  killzones: false,
  midnightOpen: false,
  smcStructure: true,
  smcFvg: true,
  smcOrderBlocks: false,
  smcLiquidity: false,
};

const DEFAULT_CHART_SETTINGS: ChartAppearanceSettings = {
  upColor: '#16a34a',
  downColor: '#dc2626',
  backgroundColor: '#060b16',
  gridColor: '#1b294a',
  sessionOpacity: 1,
  showGrid: true,
  showVolume: true,
  showWatermark: true,
  showLeftToolbar: true,
  showZoomBar: true,
  autoScale: true,
  reverseScrollZoom: false,
  priceScaleMode: 'normal',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialProfiles(): DemoUserProfile[] {
  const existing = readStorage<DemoUserProfile[]>(STORAGE_KEYS.demoProfiles, []);
  if (existing.length > 0) return existing;

  const legacyBal = readStorage<number>(STORAGE_KEYS.demoBalance, 10000);
  const legacyPositions = readStorage<VirtualDemoPosition[]>(STORAGE_KEYS.demoPositions, []);
  return [
    {
      id: 'profile-default',
      name: 'Default Trader',
      startingBalance: legacyBal > 0 ? legacyBal : 10000,
      balance: legacyBal > 0 ? legacyBal : 10000,
      positions: legacyPositions,
      pendingOrders: [],
      createdAt: Date.now(),
    },
  ];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('charts');
  const [locale, setLocale] = useState<SupportedLocale>(() =>
    readStorage<SupportedLocale>(STORAGE_KEYS.locale, 'en')
  );
  const [symbol, setSymbol] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.symbol, 'XAUUSD')
  );
  const [extraSymbols, setExtraSymbols] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.extraSymbols, [])
  );
  const [watchlists, setWatchlists] = useState<UserWatchlist[]>(() => {
    const stored = readStorage<UserWatchlist[]>(STORAGE_KEYS.watchlists, DEFAULT_WATCHLISTS);
    return stored.length > 0 ? stored : DEFAULT_WATCHLISTS;
  });
  const [activeWatchlistId, setActiveWatchlistId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeWatchlistId, 'wl-main')
  );
  const [watchlistViewMode, setWatchlistViewMode] = useState<WatchlistViewMode>(() =>
    readStorage<WatchlistViewMode>(STORAGE_KEYS.watchlistViewMode, 'detailed')
  );
  const [rightPanelTab, setRightPanelTab] = useState<RightPanelTab>(() =>
    readStorage<RightPanelTab>(STORAGE_KEYS.rightTab, 'watchlist')
  );
  const [isRightCollapsed, setIsRightCollapsed] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.rightCollapsed, false)
  );
  const [isRightExpanded, setIsRightExpanded] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [orderInitialDirection, setOrderInitialDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [orderPrefill, setOrderPrefill] = useState<DemoOrderPrefill | null>(null);
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [draftOrderPreview, setDraftOrderPreview] = useState<OrderDraftPreview | null>(null);

  const [openSymbolsSignal, setOpenSymbolsSignal] = useState(0);
  const [openAlertsSignal, setOpenAlertsSignal] = useState(0);

  const [timeframe, setTimeframe] = useState<Timeframe>(() =>
    readStorage<Timeframe>(STORAGE_KEYS.timeframe, '1h')
  );
  const [chartType, setChartType] = useState<ChartType>(() =>
    readStorage<ChartType>(STORAGE_KEYS.chartType, 'candlestick')
  );
  const [indicators, setIndicators] = useState<IndicatorSettings>(() => ({
    ...DEFAULT_INDICATORS,
    ...readStorage<Partial<IndicatorSettings>>(STORAGE_KEYS.indicators, {}),
  }));
  const [favoriteIndicators, setFavoriteIndicators] = useState<Array<keyof IndicatorSettings>>(() =>
    readStorage<Array<keyof IndicatorSettings>>(STORAGE_KEYS.favoriteIndicators, [
      'ema20',
      'smcStructure',
      'sessions',
    ])
  );
  const [recentIndicators, setRecentIndicators] = useState<Array<keyof IndicatorSettings>>(() =>
    readStorage<Array<keyof IndicatorSettings>>(STORAGE_KEYS.recentIndicators, [
      'ema20',
      'ema50',
      'smcFvg',
    ])
  );
  const [customIndicators, setCustomIndicators] = useState<CustomUserIndicator[]>(() =>
    readStorage<CustomUserIndicator[]>(STORAGE_KEYS.customIndicators, [])
  );

  // Drawings with Undo/Redo stacks
  const [drawings, setDrawings] = useState<ChartDrawing[]>(() =>
    readStorage<ChartDrawing[]>(STORAGE_KEYS.drawings, [])
  );
  const [undoStack, setUndoStack] = useState<ChartDrawing[][]>([]);
  const [redoStack, setRedoStack] = useState<ChartDrawing[][]>([]);
  const [favoriteDrawingTools, setFavoriteDrawingTools] = useState<DrawingToolType[]>(() =>
    readStorage<DrawingToolType[]>(STORAGE_KEYS.favoriteDrawingTools, [
      'trendline',
      'fib_retracement',
      'rectangle',
      'gann_box',
      'measure',
    ])
  );
  const [recentDrawingTools, setRecentDrawingTools] = useState<DrawingToolType[]>(() =>
    readStorage<DrawingToolType[]>(STORAGE_KEYS.recentDrawingTools, [
      'trendline',
      'fib_retracement',
      'hline',
    ])
  );
  const [drawingDefaults, setDrawingDefaults] = useState<DrawingStyleConfig>(() => ({
    ...DEFAULT_DRAWING_STYLE,
    ...readStorage<Partial<DrawingStyleConfig>>(STORAGE_KEYS.drawingDefaults, {}),
  }));

  const [alerts, setAlerts] = useState<ChartAlert[]>(() =>
    readStorage<ChartAlert[]>(STORAGE_KEYS.alerts, [])
  );
  const [notifications, setNotifications] = useState<AppNotificationItem[]>(() =>
    readStorage<AppNotificationItem[]>(STORAGE_KEYS.notifications, [])
  );
  const [triggeredBanner, setTriggeredBanner] = useState<string | null>(null);

  const [chartSettings, setChartSettings] = useState<ChartAppearanceSettings>(() => ({
    ...DEFAULT_CHART_SETTINGS,
    ...readStorage<Partial<ChartAppearanceSettings>>(STORAGE_KEYS.chartSettings, {}),
  }));
  const [savedLayouts, setSavedLayouts] = useState<SavedChartLayout[]>(() =>
    readStorage<SavedChartLayout[]>(STORAGE_KEYS.savedLayouts, [])
  );
  const [savedTemplates, setSavedTemplates] = useState<SavedChartTemplate[]>(() =>
    readStorage<SavedChartTemplate[]>(STORAGE_KEYS.savedTemplates, [])
  );

  // Isolated Per-User Demo Account Profiles
  const [demoProfiles, setDemoProfiles] = useState<DemoUserProfile[]>(loadInitialProfiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeProfileId, 'profile-default')
  );

  const activeProfile = useMemo(
    () => demoProfiles.find((p) => p.id === activeProfileId) ?? demoProfiles[0],
    [demoProfiles, activeProfileId]
  );

  const updateActiveProfile = useCallback(
    (updater: (profile: DemoUserProfile) => DemoUserProfile) => {
      setDemoProfiles((prev) =>
        prev.map((p) => (p.id === activeProfile.id ? updater(p) : p))
      );
    },
    [activeProfile.id]
  );

  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [catalog, setCatalog] = useState<MarketInstrument[]>([]);
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const [dataSource, setDataSource] = useState<DataSourceType>('simulated');
  const [loadingCandles, setLoadingCandles] = useState<boolean>(true);
  const [newsItems, setNewsItems] = useState<MarketNewsItem[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<EconomicEventItem[]>([]);

  const t = useMemo(() => getDictionary(locale), [locale]);
  const textDir = useMemo(() => getLocaleDirection(locale), [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = textDir;
    localStorage.setItem(STORAGE_KEYS.locale, JSON.stringify(locale));
  }, [locale, textDir]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.symbol, JSON.stringify(symbol));
  }, [symbol]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.extraSymbols, JSON.stringify(extraSymbols));
  }, [extraSymbols]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watchlists, JSON.stringify(watchlists));
  }, [watchlists]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeWatchlistId, JSON.stringify(activeWatchlistId));
  }, [activeWatchlistId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watchlistViewMode, JSON.stringify(watchlistViewMode));
  }, [watchlistViewMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.rightTab, JSON.stringify(rightPanelTab));
  }, [rightPanelTab]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.rightCollapsed, JSON.stringify(isRightCollapsed));
  }, [isRightCollapsed]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.timeframe, JSON.stringify(timeframe));
  }, [timeframe]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chartType, JSON.stringify(chartType));
  }, [chartType]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.indicators, JSON.stringify(indicators));
  }, [indicators]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favoriteIndicators, JSON.stringify(favoriteIndicators));
  }, [favoriteIndicators]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recentIndicators, JSON.stringify(recentIndicators));
  }, [recentIndicators]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customIndicators, JSON.stringify(customIndicators));
  }, [customIndicators]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.drawings, JSON.stringify(drawings));
  }, [drawings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chartSettings, JSON.stringify(chartSettings));
  }, [chartSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.savedLayouts, JSON.stringify(savedLayouts));
  }, [savedLayouts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.savedTemplates, JSON.stringify(savedTemplates));
  }, [savedTemplates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.demoProfiles, JSON.stringify(demoProfiles));
  }, [demoProfiles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeProfileId, JSON.stringify(activeProfileId));
  }, [activeProfileId]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.favoriteDrawingTools,
      JSON.stringify(favoriteDrawingTools)
    );
  }, [favoriteDrawingTools]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.recentDrawingTools,
      JSON.stringify(recentDrawingTools)
    );
  }, [recentDrawingTools]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.drawingDefaults, JSON.stringify(drawingDefaults));
  }, [drawingDefaults]);

  const loadQuotes = useCallback(async () => {
    try {
      const res = await fetchMarketQuotes(extraSymbols);
      setQuotes(res.quotes);
      setCatalog(res.catalog);
    } catch {
      // Retain existing quotes
    }
  }, [extraSymbols]);

  const loadCandles = useCallback(
    async (showLoader: boolean) => {
      if (showLoader) setLoadingCandles(true);
      try {
        const res = await fetchMarketCandles(symbol, timeframe, 260);
        setCandles(res.candles);
        setDataSource(res.dataSource);
      } catch {
        // Retain previous candles
      } finally {
        if (showLoader) setLoadingCandles(false);
      }
    },
    [symbol, timeframe]
  );

  useEffect(() => {
    loadQuotes();
    const timer = setInterval(loadQuotes, 5000);
    return () => clearInterval(timer);
  }, [loadQuotes]);

  useEffect(() => {
    loadCandles(true);
    const timer = setInterval(() => loadCandles(false), 6000);
    return () => clearInterval(timer);
  }, [loadCandles]);

  useEffect(() => {
    fetchMarketNews()
      .then((res) => setNewsItems(res.items))
      .catch(() => {});
    fetchEconomicCalendar()
      .then((events) => setCalendarEvents(events))
      .catch(() => {});
  }, []);

  // Evaluate Pending Demo Orders & Auto SL/TP hits whenever live quotes tick
  useEffect(() => {
    if (quotes.length === 0) return;
    const qMap = new Map(quotes.map((q) => [q.symbol, q]));

    setDemoProfiles((prevProfiles) =>
      prevProfiles.map((prof) => {
        let changed = false;
        let nextBalance = prof.balance;
        const newlyOpenedFromPending: VirtualDemoPosition[] = [];
        const remainingPending: PendingDemoOrder[] = [];

        for (const ord of prof.pendingOrders) {
          const q = qMap.get(ord.symbol);
          if (!q) {
            remainingPending.push(ord);
            continue;
          }
          const hit =
            (ord.orderType === 'buy_limit' && q.ask <= ord.triggerPrice) ||
            (ord.orderType === 'buy_stop' && q.ask >= ord.triggerPrice) ||
            (ord.orderType === 'sell_limit' && q.bid >= ord.triggerPrice) ||
            (ord.orderType === 'sell_stop' && q.bid <= ord.triggerPrice);

          if (hit) {
            changed = true;
            const fillPrice = ord.orderType.startsWith('buy') ? q.ask : q.bid;
            newlyOpenedFromPending.push({
              id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              symbol: ord.symbol,
              direction: ord.direction,
              orderType: ord.orderType,
              entryPrice: fillPrice,
              stopLoss: ord.stopLoss,
              takeProfit: ord.takeProfit,
              lotSize: ord.lotSize,
              riskReward: ord.riskReward,
              usedMargin: computeRequiredMargin(ord.symbol, ord.lotSize, fillPrice),
              status: 'open',
              virtualPnL: 0,
              dataSource: q.dataSource,
              openedAt: Date.now(),
            });
          } else {
            remainingPending.push(ord);
          }
        }

        const nextPositions = [...newlyOpenedFromPending, ...prof.positions].map((pos) => {
          if (pos.status === 'closed') return pos;
          const q = qMap.get(pos.symbol);
          if (!q) return pos;
          const exitMarket = pos.direction === 'BUY' ? q.bid : q.ask;

          let closeReason: 'sl' | 'tp' | null = null;
          let triggerExit = exitMarket;
          if (pos.direction === 'BUY') {
            if (pos.stopLoss > 0 && exitMarket <= pos.stopLoss) {
              closeReason = 'sl';
              triggerExit = pos.stopLoss;
            } else if (pos.takeProfit > 0 && exitMarket >= pos.takeProfit) {
              closeReason = 'tp';
              triggerExit = pos.takeProfit;
            }
          } else {
            if (pos.stopLoss > 0 && exitMarket >= pos.stopLoss) {
              closeReason = 'sl';
              triggerExit = pos.stopLoss;
            } else if (pos.takeProfit > 0 && exitMarket <= pos.takeProfit) {
              closeReason = 'tp';
              triggerExit = pos.takeProfit;
            }
          }

          if (closeReason) {
            changed = true;
            const realized = computeLivePnL(pos, triggerExit);
            nextBalance = Number((nextBalance + realized).toFixed(2));
            return {
              ...pos,
              status: 'closed' as const,
              exitPrice: triggerExit,
              closedReason: closeReason,
              virtualPnL: realized,
              closedAt: Date.now(),
            };
          }
          return pos;
        });

        if (!changed) return prof;
        return {
          ...prof,
          balance: nextBalance,
          positions: nextPositions,
          pendingOrders: remainingPending,
        };
      })
    );
  }, [quotes]);

  // Evaluate Price, Indicator, and Drawing Alerts on candle updates
  useEffect(() => {
    if (candles.length < 3) return;
    const latest = candles[candles.length - 1];
    const prev = candles[candles.length - 2];

    const ema20 = calculateEMA(candles, 20);
    const ema50 = calculateEMA(candles, 50);
    const rsi = calculateRSI(candles, 14);

    let anyChanged = false;
    const newNotifications: AppNotificationItem[] = [];

    const updatedAlerts = alerts.map((a) => {
      if (!a.active || a.triggered || a.symbol !== symbol) return a;

      let hit = false;
      if (a.condition === 'price_above' && a.targetPrice !== undefined) {
        hit = latest.close >= a.targetPrice;
      } else if (a.condition === 'price_below' && a.targetPrice !== undefined) {
        hit = latest.close <= a.targetPrice;
      } else if (a.condition === 'drawing_cross' && a.targetPrice !== undefined) {
        hit =
          (prev.close < a.targetPrice && latest.high >= a.targetPrice) ||
          (prev.close > a.targetPrice && latest.low <= a.targetPrice);
      } else if (a.condition === 'ema_bull_cross' && ema20.length >= 2 && ema50.length >= 2) {
        hit =
          ema20[ema20.length - 2].value <= ema50[ema50.length - 2].value &&
          ema20[ema20.length - 1].value > ema50[ema50.length - 1].value;
      } else if (a.condition === 'ema_bear_cross' && ema20.length >= 2 && ema50.length >= 2) {
        hit =
          ema20[ema20.length - 2].value >= ema50[ema50.length - 2].value &&
          ema20[ema20.length - 1].value < ema50[ema50.length - 1].value;
      } else if (a.condition === 'rsi_overbought' && rsi.length >= 1) {
        hit = rsi[rsi.length - 1].value >= 70;
      } else if (a.condition === 'rsi_oversold' && rsi.length >= 1) {
        hit = rsi[rsi.length - 1].value <= 30;
      }

      if (hit) {
        anyChanged = true;
        const msg = `Alert Triggered: ${symbol} @ ${latest.close}`;
        setTriggeredBanner(msg);
        setTimeout(() => setTriggeredBanner(null), 5000);
        newNotifications.push({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: `${symbol} Alert`,
          message: `${a.condition} triggered at ${latest.close}`,
          timestamp: Date.now(),
          read: false,
          kind: 'alert',
        });
        return {
          ...a,
          triggered: true,
          active: false,
          triggeredAt: Date.now(),
          triggeredPrice: latest.close,
        };
      }
      return a;
    });

    if (anyChanged) {
      setAlerts(updatedAlerts);
      if (newNotifications.length > 0) {
        setNotifications((prevN) => [...newNotifications, ...prevN].slice(0, 30));
      }
    }
  }, [candles, symbol]);

  const activeQuote = useMemo(
    () => quotes.find((q) => q.symbol === symbol),
    [quotes, symbol]
  );

  const demoMetrics = useMemo(
    () =>
      computeDemoAccountMetrics(
        activeProfile.balance,
        activeProfile.positions,
        activeProfile.pendingOrders,
        quotes
      ),
    [activeProfile, quotes]
  );

  const handleAddSymbol = (newSym: string) => {
    setExtraSymbols((prev) => (prev.includes(newSym) ? prev : [...prev, newSym]));
    setWatchlists((prev) =>
      prev.map((wl) =>
        wl.id === activeWatchlistId && !wl.symbols.includes(newSym)
          ? {...wl, symbols: [...wl.symbols, newSym]}
          : wl
      )
    );
  };

  const handleCreateWatchlist = (name: string) => {
    const newId = `wl-${Date.now()}`;
    setWatchlists((prev) => [...prev, {id: newId, name, symbols: [symbol]}]);
    setActiveWatchlistId(newId);
  };

  const handleRenameWatchlist = (id: string, name: string) => {
    setWatchlists((prev) => prev.map((wl) => (wl.id === id ? {...wl, name} : wl)));
  };

  const handleDeleteWatchlist = (id: string) => {
    setWatchlists((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((wl) => wl.id !== id);
      if (activeWatchlistId === id && filtered[0]) {
        setActiveWatchlistId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleRemoveSymbolFromList = (watchlistId: string, sym: string) => {
    setWatchlists((prev) =>
      prev.map((wl) => {
        if (wl.id !== watchlistId || wl.symbols.length <= 1) return wl;
        return {...wl, symbols: wl.symbols.filter((s) => s !== sym)};
      })
    );
  };

  const handleReorderSymbolInList = (
    watchlistId: string,
    sym: string,
    dir: 'up' | 'down'
  ) => {
    setWatchlists((prev) =>
      prev.map((wl) => {
        if (wl.id !== watchlistId) return wl;
        const idx = wl.symbols.indexOf(sym);
        if (idx === -1) return wl;
        const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= wl.symbols.length) return wl;
        const copy = [...wl.symbols];
        const tmp = copy[idx];
        copy[idx] = copy[swapIdx];
        copy[swapIdx] = tmp;
        return {...wl, symbols: copy};
      })
    );
  };

  const handleToggleIndicator = (key: keyof IndicatorSettings) => {
    setIndicators((prev) => ({...prev, [key]: !prev[key]}));
    setRecentIndicators((prev) => [key, ...prev.filter((k) => k !== key)].slice(0, 6));
  };

  const handleToggleFavoriteIndicator = (key: keyof IndicatorSettings) => {
    setFavoriteIndicators((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const commitDrawingsChange = (next: ChartDrawing[]) => {
    setUndoStack((prev) => [...prev.slice(-24), drawings]);
    setRedoStack([]);
    setDrawings(next);
  };

  const handleAddDrawing = (drawing: ChartDrawing) => {
    commitDrawingsChange([...drawings, drawing]);
  };

  const handleUpdateDrawing = (updated: ChartDrawing) => {
    commitDrawingsChange(drawings.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDuplicateDrawing = (drawing: ChartDrawing) => {
    const cloned = JSON.parse(JSON.stringify(drawing)) as ChartDrawing;
    cloned.id = `${drawing.type}-copy-${Date.now()}`;
    cloned.locked = false;
    cloned.hidden = false;
    const step =
      candles.length > 1
        ? (candles[candles.length - 1].time - candles[candles.length - 2].time) * 3
        : 3600;
    const shiftPrice =
      candles.length > 0 ? Math.max(candles[candles.length - 1].close * 0.002, 0.0005) : 1;

    if (cloned.type === 'hline') {
      cloned.price += shiftPrice;
    } else if (cloned.type === 'trendline') {
      cloned.p1.time += step;
      cloned.p2.time += step;
      cloned.p1.price += shiftPrice;
      cloned.p2.price += shiftPrice;
    } else if (cloned.type === 'buy_analysis' || cloned.type === 'sell_analysis') {
      cloned.entryTime += step;
      cloned.endTime += step;
    } else if (isVectorDrawing(cloned)) {
      cloned.points = cloned.points.map((pt) => ({
        time: pt.time + step,
        price: pt.price + shiftPrice,
      }));
    }
    commitDrawingsChange([...drawings, cloned]);
  };

  const handleDeleteDrawing = (id: string) => {
    commitDrawingsChange(drawings.filter((d) => d.id !== id));
  };

  const handleLockAllDrawings = (locked: boolean) => {
    commitDrawingsChange(drawings.map((d) => (d.symbol === symbol ? {...d, locked} : d)));
  };

  const handleHideAllDrawings = (hidden: boolean) => {
    commitDrawingsChange(drawings.map((d) => (d.symbol === symbol ? {...d, hidden} : d)));
  };

  const handleReorderDrawing = (id: string, dir: 'forward' | 'backward') => {
    const idx = drawings.findIndex((d) => d.id === id);
    if (idx === -1) return;
    const copy = [...drawings];
    const [target] = copy.splice(idx, 1);
    if (dir === 'forward') copy.push(target);
    else copy.unshift(target);
    commitDrawingsChange(copy);
  };

  const handleToggleFavoriteDrawingTool = (tool: DrawingToolType) => {
    if (tool === 'cursor' || tool === 'cursor_dot' || tool === 'cursor_arrow' || tool === 'eraser') {
      return;
    }
    setFavoriteDrawingTools((prev) =>
      prev.includes(tool) ? prev.filter((x) => x !== tool) : [...prev, tool]
    );
  };

  const handleTrackRecentDrawingTool = (tool: DrawingToolType) => {
    if (tool === 'cursor' || tool === 'cursor_dot' || tool === 'cursor_arrow' || tool === 'eraser') {
      return;
    }
    setRecentDrawingTools((prev) => [tool, ...prev.filter((x) => x !== tool)].slice(0, 8));
  };

  const handleClearDrawings = () => {
    const remaining = drawings.filter((d) => d.symbol !== symbol);
    if (remaining.length === drawings.length) return;
    commitDrawingsChange(remaining);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, drawings]);
    setDrawings(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, drawings]);
    setDrawings(next);
  };

  const handleSubmitDemoOrder = (submitted: SubmittedDemoOrder) => {
    if (submitted.orderType === 'market') {
      const newPos: VirtualDemoPosition = {
        id: `demo-${Date.now()}`,
        symbol: submitted.symbol,
        direction: submitted.direction,
        orderType: 'market',
        entryPrice: submitted.entryPrice,
        stopLoss: submitted.stopLoss,
        takeProfit: submitted.takeProfit,
        lotSize: submitted.lotSize,
        riskReward: submitted.riskReward,
        usedMargin: submitted.requiredMargin,
        status: 'open',
        virtualPnL: 0,
        dataSource: submitted.dataSource,
        openedAt: Date.now(),
      };
      updateActiveProfile((prof) => ({
        ...prof,
        positions: [newPos, ...prof.positions],
      }));
      setSelectedPositionId(newPos.id);
    } else {
      const newPending: PendingDemoOrder = {
        id: `pending-${Date.now()}`,
        symbol: submitted.symbol,
        orderType: submitted.orderType,
        direction: submitted.direction,
        triggerPrice: submitted.entryPrice,
        lotSize: submitted.lotSize,
        stopLoss: submitted.stopLoss,
        takeProfit: submitted.takeProfit,
        riskPercent: submitted.riskPercent,
        estimatedProfit: submitted.estimatedProfit,
        estimatedLoss: submitted.estimatedLoss,
        riskReward: submitted.riskReward,
        dataSource: submitted.dataSource,
        createdAt: Date.now(),
      };
      updateActiveProfile((prof) => ({
        ...prof,
        pendingOrders: [newPending, ...prof.pendingOrders],
      }));
    }
  };

  const handleClosePosition = (id: string, exitPrice: number) => {
    updateActiveProfile((prof) => {
      let nextBal = prof.balance;
      const nextPositions = prof.positions.map((pos) => {
        if (pos.id !== id || pos.status === 'closed') return pos;
        const realized = computeLivePnL(pos, exitPrice);
        nextBal = Number((nextBal + realized).toFixed(2));
        return {
          ...pos,
          status: 'closed' as const,
          exitPrice,
          closedReason: 'manual' as const,
          virtualPnL: realized,
          closedAt: Date.now(),
        };
      });
      return {...prof, balance: nextBal, positions: nextPositions};
    });
    setSelectedPositionId((curr) => (curr === id ? null : curr));
  };

  const handleModifySlTp = (id: string, stopLoss: number, takeProfit: number) => {
    updateActiveProfile((prof) => ({
      ...prof,
      positions: prof.positions.map((pos) => {
        if (pos.id !== id) return pos;
        const risk = Math.abs(pos.entryPrice - stopLoss);
        const reward = Math.abs(takeProfit - pos.entryPrice);
        const rr = risk > 0 ? Number((reward / risk).toFixed(2)) : pos.riskReward;
        return {...pos, stopLoss, takeProfit, riskReward: rr};
      }),
    }));
  };

  const handleModifyPositionLot = (id: string, lotSize: number) => {
    const clampedLot = Math.min(50, Math.max(0.01, Number(lotSize.toFixed(2))));
    const target = activeProfile.positions.find((p) => p.id === id && p.status === 'open');
    if (!target) return;
    const oldMargin = target.usedMargin ?? computeRequiredMargin(target.symbol, target.lotSize, target.entryPrice);
    const nextMargin = computeRequiredMargin(target.symbol, clampedLot, target.entryPrice);
    const deltaMargin = nextMargin - oldMargin;
    if (deltaMargin > demoMetrics.freeMargin) return;

    updateActiveProfile((prof) => ({
      ...prof,
      positions: prof.positions.map((pos) =>
        pos.id === id ? {...pos, lotSize: clampedLot, usedMargin: nextMargin} : pos
      ),
    }));
  };

  const handleOpenSideOrderPanel = useCallback(
    (direction: 'BUY' | 'SELL', prefill?: DemoOrderPrefill | null) => {
      setOrderInitialDirection(direction);
      setOrderPrefill(prefill ?? null);
      setRightPanelTab('order');
      setIsRightCollapsed(false);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsMobileDrawerOpen(true);
      }
    },
    []
  );

  const handleCancelPendingOrder = (id: string) => {
    updateActiveProfile((prof) => ({
      ...prof,
      pendingOrders: prof.pendingOrders.filter((o) => o.id !== id),
    }));
  };

  const handleResetDemoAccount = () => {
    updateActiveProfile((prof) => ({
      ...prof,
      balance: prof.startingBalance,
      positions: [],
      pendingOrders: [],
    }));
  };

  const handleSetStartingBalance = (amount: number) => {
    const clamped = Math.min(100000, Math.max(1000, amount));
    updateActiveProfile((prof) => ({
      ...prof,
      startingBalance: clamped,
      balance: clamped,
      positions: [],
      pendingOrders: [],
    }));
  };

  const handleCreateDemoProfile = (name: string, startingBalance: number) => {
    const newId = `profile-${Date.now()}`;
    const newProf: DemoUserProfile = {
      id: newId,
      name,
      startingBalance,
      balance: startingBalance,
      positions: [],
      pendingOrders: [],
      createdAt: Date.now(),
    };
    setDemoProfiles((prev) => [...prev, newProf]);
    setActiveProfileId(newId);
  };

  const handleSaveNamedLayout = (name: string) => {
    const layout: SavedChartLayout = {
      id: `layout-${Date.now()}`,
      name,
      symbol,
      timeframe,
      chartType,
      indicators,
      chartSettings,
      savedAt: Date.now(),
    };
    setSavedLayouts((prev) => [layout, ...prev.slice(0, 11)]);
  };

  const handleLoadLayout = (layout: SavedChartLayout) => {
    setSymbol(layout.symbol);
    setTimeframe(layout.timeframe);
    setChartType(layout.chartType);
    setIndicators(layout.indicators);
    if (layout.chartSettings) setChartSettings(layout.chartSettings);
  };

  const handleSaveTemplate = (name: string) => {
    const tpl: SavedChartTemplate = {
      id: `tpl-${Date.now()}`,
      name,
      chartType,
      indicators,
      chartSettings,
      drawingDefaults,
      savedAt: Date.now(),
    };
    setSavedTemplates((prev) => [tpl, ...prev.slice(0, 11)]);
  };

  const handleLoadTemplate = (tpl: SavedChartTemplate) => {
    setChartType(tpl.chartType);
    setIndicators(tpl.indicators);
    setChartSettings(tpl.chartSettings);
    setDrawingDefaults(tpl.drawingDefaults);
  };

  return (
    <div
      dir={textDir}
      className={`flex flex-col bg-[#040711] text-slate-100 ${
        activeTab === 'charts' ? 'h-dvh overflow-hidden' : 'min-h-screen'
      }`}
    >
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        locale={locale}
        onLocaleChange={setLocale}
        activeProfileName={activeProfile.name}
        t={t}
      />

      <main
        className={`flex-1 flex flex-col w-full mx-auto ${
          activeTab === 'charts'
            ? 'min-h-0 overflow-hidden p-1.5 sm:p-2 lg:p-2.5 max-w-[1920px]'
            : 'p-3 lg:p-4 max-w-[1680px]'
        }`}
      >
        {triggeredBanner && (
          <div className="mb-2 px-4 py-1.5 rounded-md bg-[#111c36] border border-[#d4af37] text-xs font-medium text-[#f3c64f] flex items-center justify-between shrink-0">
            <span>{triggeredBanner}</span>
            <button
              onClick={() => setTriggeredBanner(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            {/* Compact Educational Context & Virtual Demo Summary Strip */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#070d1c] border border-[#1b294a] rounded-lg text-xs">
              <span className="text-slate-400 truncate">{t.common.educationalOnly}</span>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="text-slate-400">
                  {t.demo.virtualBalance}:{' '}
                  <span className="font-mono font-semibold tabular-nums text-[#f3c64f]">
                    ${demoMetrics.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </span>
                <span className="text-slate-400 hidden sm:inline">
                  {t.demo.equity}:{' '}
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      demoMetrics.floatingPnL >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]'
                    }`}
                  >
                    ${demoMetrics.equity.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </span>
                <button
                  onClick={() => setActiveTab('demo')}
                  className="text-slate-200 hover:text-[#f3c64f] underline underline-offset-4 cursor-pointer"
                >
                  {t.demo.openPositions}: {demoMetrics.openCount} · {t.demo.pendingOrders}: {demoMetrics.pendingCount}
                </button>

                <button
                  onClick={() => setIsMobileDrawerOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111c36] border border-[#d4af37]/60 text-[#f3c64f] font-medium cursor-pointer"
                >
                  <PanelRightOpen className="w-3.5 h-3.5" />
                  <span>{t.marketWatch.openPanel}</span>
                </button>
              </div>
            </div>

            {/* Chart Left/Center + Collapsible Right Market Watch Dock */}
            <div className="flex-1 min-h-0 flex gap-2 overflow-hidden">
              <ChartWorkspace
                symbol={symbol}
                onSelectSymbol={setSymbol}
                onAddSymbol={handleAddSymbol}
                quotes={quotes}
                catalog={catalog}
                quote={activeQuote}
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                chartType={chartType}
                onChartTypeChange={setChartType}
                candles={candles}
                dataSource={dataSource}
                loading={loadingCandles}
                indicators={indicators}
                onToggleIndicator={handleToggleIndicator}
                favoriteIndicators={favoriteIndicators}
                onToggleFavoriteIndicator={handleToggleFavoriteIndicator}
                recentIndicators={recentIndicators}
                customIndicators={customIndicators}
                onAddCustomIndicator={(ci) => setCustomIndicators((prev) => [...prev, ci])}
                onToggleCustomIndicator={(id) =>
                  setCustomIndicators((prev) =>
                    prev.map((c) => (c.id === id ? {...c, enabled: !c.enabled} : c))
                  )
                }
                onDeleteCustomIndicator={(id) =>
                  setCustomIndicators((prev) => prev.filter((c) => c.id !== id))
                }
                drawings={drawings}
                onAddDrawing={handleAddDrawing}
                onUpdateDrawing={handleUpdateDrawing}
                onDuplicateDrawing={handleDuplicateDrawing}
                onDeleteDrawing={handleDeleteDrawing}
                onClearDrawings={handleClearDrawings}
                onLockAllDrawings={handleLockAllDrawings}
                onHideAllDrawings={handleHideAllDrawings}
                onReorderDrawing={handleReorderDrawing}
                favoriteDrawingTools={favoriteDrawingTools}
                onToggleFavoriteDrawingTool={handleToggleFavoriteDrawingTool}
                recentDrawingTools={recentDrawingTools}
                onTrackRecentDrawingTool={handleTrackRecentDrawingTool}
                drawingDefaults={drawingDefaults}
                onSaveDrawingDefaults={setDrawingDefaults}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                onUndo={handleUndo}
                onRedo={handleRedo}
                alerts={alerts}
                onCreateAlert={(a) => setAlerts((prev) => [a, ...prev])}
                onToggleAlert={(id) =>
                  setAlerts((prev) =>
                    prev.map((a) => (a.id === id ? {...a, active: !a.active} : a))
                  )
                }
                onDeleteAlert={(id) =>
                  setAlerts((prev) => prev.filter((a) => a.id !== id))
                }
                chartSettings={chartSettings}
                onUpdateChartSettings={setChartSettings}
                onResetChartSettings={() => setChartSettings(DEFAULT_CHART_SETTINGS)}
                savedLayouts={savedLayouts}
                onSaveNamedLayout={handleSaveNamedLayout}
                onLoadLayout={handleLoadLayout}
                onDeleteLayout={(id) =>
                  setSavedLayouts((prev) => prev.filter((l) => l.id !== id))
                }
                savedTemplates={savedTemplates}
                onSaveTemplate={handleSaveTemplate}
                onLoadTemplate={handleLoadTemplate}
                onDeleteTemplate={(id) =>
                  setSavedTemplates((prev) => prev.filter((tpl) => tpl.id !== id))
                }
                demoBalance={demoMetrics.balance}
                demoFreeMargin={demoMetrics.freeMargin}
                openPositions={activeProfile.positions}
                pendingOrders={activeProfile.pendingOrders}
                draftOrderPreview={draftOrderPreview}
                selectedPositionId={selectedPositionId}
                onSelectPosition={setSelectedPositionId}
                onModifySlTp={handleModifySlTp}
                onClosePosition={handleClosePosition}
                onSubmitDemoOrder={handleSubmitDemoOrder}
                onOpenSideOrderPanel={handleOpenSideOrderPanel}
                openSymbolsSignal={openSymbolsSignal}
                openAlertsSignal={openAlertsSignal}
                t={t}
              />

              <RightSideDock
                activeTab={rightPanelTab}
                onSelectTab={setRightPanelTab}
                isCollapsed={isRightCollapsed}
                onToggleCollapse={() => setIsRightCollapsed((v) => !v)}
                isMobileDrawerOpen={isMobileDrawerOpen}
                onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
                isPanelExpanded={isRightExpanded}
                onToggleExpandPanel={() => setIsRightExpanded((v) => !v)}
                watchlists={watchlists}
                activeWatchlistId={activeWatchlistId}
                onSelectWatchlist={setActiveWatchlistId}
                onCreateWatchlist={handleCreateWatchlist}
                onRenameWatchlist={handleRenameWatchlist}
                onDeleteWatchlist={handleDeleteWatchlist}
                onRemoveSymbolFromList={handleRemoveSymbolFromList}
                onReorderSymbolInList={handleReorderSymbolInList}
                viewMode={watchlistViewMode}
                onChangeViewMode={setWatchlistViewMode}
                quotes={quotes}
                activeSymbol={symbol}
                onSelectSymbol={(sym) => {
                  setSymbol(sym);
                  setIsMobileDrawerOpen(false);
                }}
                onOpenAddSymbolModal={() => setOpenSymbolsSignal((c) => c + 1)}
                newsItems={newsItems}
                calendarEvents={calendarEvents}
                locale={locale}
                alerts={alerts}
                onOpenAlertsModal={() => setOpenAlertsSignal((c) => c + 1)}
                onToggleAlert={(id) =>
                  setAlerts((prev) =>
                    prev.map((a) => (a.id === id ? {...a, active: !a.active} : a))
                  )
                }
                onDeleteAlert={(id) =>
                  setAlerts((prev) => prev.filter((a) => a.id !== id))
                }
                indicators={indicators}
                onToggleIndicator={handleToggleIndicator}
                customIndicators={customIndicators}
                onToggleCustomIndicator={(id) =>
                  setCustomIndicators((prev) =>
                    prev.map((c) => (c.id === id ? {...c, enabled: !c.enabled} : c))
                  )
                }
                drawings={drawings}
                onDeleteDrawing={handleDeleteDrawing}
                notifications={notifications}
                onMarkAllNotificationsRead={() =>
                  setNotifications((prev) => prev.map((n) => ({...n, read: true})))
                }
                dataSource={dataSource}
                demoBalance={demoMetrics.balance}
                demoFreeMargin={demoMetrics.freeMargin}
                orderInitialDirection={orderInitialDirection}
                orderPrefill={orderPrefill}
                openPositions={activeProfile.positions}
                pendingOrders={activeProfile.pendingOrders}
                selectedPositionId={selectedPositionId}
                onConfirmOrder={handleSubmitDemoOrder}
                onModifySlTp={handleModifySlTp}
                onModifyLotSize={handleModifyPositionLot}
                onClosePosition={handleClosePosition}
                onCancelPendingOrder={handleCancelPendingOrder}
                onSelectPosition={setSelectedPositionId}
                onDraftOrderChange={setDraftOrderPreview}
                t={t}
              />
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <PlatformOverview
            quotes={quotes}
            onOpenSymbolChart={(sym) => {
              setSymbol(sym);
              setActiveTab('charts');
            }}
            t={t}
          />
        )}

        {activeTab === 'demo' && (
          <VirtualDemoPanel
            profiles={demoProfiles}
            activeProfile={activeProfile}
            onSelectProfile={setActiveProfileId}
            onCreateProfile={handleCreateDemoProfile}
            onSetStartingBalance={handleSetStartingBalance}
            quotes={quotes}
            onClosePosition={handleClosePosition}
            onModifySlTp={handleModifySlTp}
            onCancelPendingOrder={handleCancelPendingOrder}
            onResetBalance={handleResetDemoAccount}
            onSelectSymbol={(sym) => {
              setSymbol(sym);
              setActiveTab('charts');
            }}
            t={t}
          />
        )}

        {activeTab === 'news' && (
          <MarketNewsBriefs items={newsItems} locale={locale} t={t} />
        )}
      </main>
    </div>
  );
}
