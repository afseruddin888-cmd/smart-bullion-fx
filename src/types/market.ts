export type MarketCategory = 'bullion' | 'forex' | 'crypto';

export type Timeframe =
  | '1m'
  | '2m'
  | '3m'
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '2h'
  | '4h'
  | '6h'
  | '12h'
  | '1d'
  | '3d'
  | '1w'
  | '1M';

export type ChartType =
  | 'candlestick'
  | 'hollow'
  | 'bar'
  | 'line'
  | 'area'
  | 'heikin_ashi'
  | 'baseline';

export type DataSourceType = 'real' | 'simulated' | 'indicative';

export type MarketOpenStatus = 'open' | 'closed';

export interface CandlePoint {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketInstrument {
  symbol: string;
  name: string;
  category: MarketCategory;
  decimals: number;
  contractSize: number;
  basePrice: number;
  isCustom?: boolean;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  category: MarketCategory;
  price: number;
  bid: number;
  ask: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  high52w: number | null;
  low52w: number | null;
  volume24h: number | null;
  marketStatus: MarketOpenStatus;
  decimals: number;
  contractSize?: number;
  dataSource: DataSourceType;
  updatedAt: number;
}

export interface CandlesResponse {
  symbol: string;
  timeframe: Timeframe;
  dataSource: DataSourceType;
  candles: CandlePoint[];
  lastUpdated: number;
}

export interface IndicatorSettings {
  ema20: boolean;
  ema50: boolean;
  sma200: boolean;
  bollinger: boolean;
  rsi14: boolean;
  volume: boolean;
  sessions: boolean;
  killzones: boolean;
  midnightOpen: boolean;
  smcStructure: boolean;
  smcFvg: boolean;
  smcOrderBlocks: boolean;
  smcLiquidity: boolean;
}

export interface CustomUserIndicator {
  id: string;
  name: string;
  type: 'ema' | 'sma';
  period: number;
  color: string;
  enabled: boolean;
}

export type PriceScaleModeType = 'normal' | 'logarithmic' | 'percentage';

export interface ChartAppearanceSettings {
  upColor: string;
  downColor: string;
  backgroundColor: string;
  gridColor: string;
  sessionOpacity: number;
  showGrid: boolean;
  showVolume: boolean;
  showWatermark: boolean;
  showLeftToolbar: boolean;
  showZoomBar: boolean;
  autoScale: boolean;
  reverseScrollZoom: boolean;
  priceScaleMode: PriceScaleModeType;
}

export type AlertCondition =
  | 'price_above'
  | 'price_below'
  | 'ema_bull_cross'
  | 'ema_bear_cross'
  | 'rsi_overbought'
  | 'rsi_oversold'
  | 'drawing_cross';

export interface ChartAlert {
  id: string;
  symbol: string;
  kind: 'price' | 'indicator' | 'drawing';
  condition: AlertCondition;
  targetPrice?: number;
  drawingId?: string;
  drawingLabel?: string;
  active: boolean;
  triggered: boolean;
  triggeredAt?: number;
  triggeredPrice?: number;
  createdAt: number;
  note?: string;
}

export interface SavedChartLayout {
  id: string;
  name: string;
  symbol: string;
  timeframe: Timeframe;
  chartType: ChartType;
  indicators: IndicatorSettings;
  chartSettings?: ChartAppearanceSettings;
  savedAt: number;
}

export interface SavedChartTemplate {
  id: string;
  name: string;
  chartType: ChartType;
  indicators: IndicatorSettings;
  chartSettings: ChartAppearanceSettings;
  drawingDefaults: DrawingStyleConfig;
  savedAt: number;
}

export type DrawingCategoryId =
  | 'cursor'
  | 'trend'
  | 'channel'
  | 'pitchfork'
  | 'fibonacci'
  | 'gann'
  | 'measurement'
  | 'shapes'
  | 'brush_arrow'
  | 'annotation'
  | 'elliott';

export type DrawingToolType =
  // 1. Cursor Tools
  | 'cursor'
  | 'cursor_dot'
  | 'cursor_arrow'
  | 'eraser'
  // 2. Trend Line Tools
  | 'trendline'
  | 'ray'
  | 'info_line'
  | 'extended_line'
  | 'trend_angle'
  | 'hline'
  | 'hray'
  | 'vline'
  | 'cross_line'
  // 3. Channel Tools
  | 'parallel_channel'
  | 'regression_trend'
  | 'flat_top_channel'
  | 'flat_bottom_channel'
  | 'disjoint_channel'
  | 'andrews_pitchfork'
  | 'schiff_pitchfork'
  // 4. Pitchfork Tools
  | 'pitchfork'
  | 'modified_schiff_pitchfork'
  | 'inside_pitchfork'
  // 5. Fibonacci Tools
  | 'fib_retracement'
  | 'fib_extension'
  | 'fib_channel'
  | 'fib_time_zone'
  | 'fib_speed_arc'
  | 'fib_trend_time'
  | 'fib_circles'
  | 'fib_spiral'
  | 'fib_time_projection'
  | 'fib_wedge'
  | 'pitchfan'
  // 6. Gann Tools
  | 'gann_box'
  | 'gann_square_fixed'
  | 'gann_square'
  | 'gann_fan'
  | 'gann_grid'
  | 'gann_angles'
  // 7. Measurement & Position Tools
  | 'price_range'
  | 'date_range'
  | 'price_date_range'
  | 'bars_pattern'
  | 'ghost_feed'
  | 'projection_tool'
  | 'measure'
  | 'buy_analysis'
  | 'sell_analysis'
  // 8. Geometric Shapes
  | 'rectangle'
  | 'rotated_rectangle'
  | 'path'
  | 'circle'
  | 'ellipse'
  | 'polyline'
  | 'triangle'
  | 'arc'
  | 'curve'
  | 'double_curve'
  // 9. Brush and Arrow Tools
  | 'brush'
  | 'highlighter'
  | 'arrow'
  | 'arrow_marker'
  | 'arrow_up'
  | 'arrow_down'
  | 'callout_arrow'
  // 10. Text and Annotations
  | 'text'
  | 'callout'
  | 'price_note'
  | 'note'
  | 'price_label'
  | 'pin'
  | 'table'
  | 'comment'
  | 'marker'
  | 'signpost'
  | 'flag'
  | 'image'
  | 'idea'
  // 11. Elliott Wave
  | 'elliott_impulse'
  | 'elliott_corrective'
  | 'elliott_abc'
  | 'elliott_triangle';

export type DrawingLineStyle = 'solid' | 'dashed' | 'dotted';

export interface FibLevelConfig {
  value: number;
  enabled: boolean;
  color?: string;
}

export interface GannAngleConfig {
  ratio: string;
  slope: number;
  enabled: boolean;
  color?: string;
}

export interface DrawingStyleConfig {
  color: string;
  bgColor: string;
  lineWidth: number;
  lineStyle: DrawingLineStyle;
  fillOpacity: number;
  extendLeft?: boolean;
  extendRight?: boolean;
  fibLevels?: FibLevelConfig[];
  gannAngles?: GannAngleConfig[];
}

export interface HorizontalLineDrawing {
  id: string;
  type: 'hline';
  symbol: string;
  price: number;
  color: string;
  bgColor?: string;
  label?: string;
  lineWidth?: number;
  lineStyle?: DrawingLineStyle;
  locked?: boolean;
  hidden?: boolean;
}

export interface TrendlinePoint {
  time: number;
  price: number;
}

export interface TrendlineDrawing {
  id: string;
  type: 'trendline';
  symbol: string;
  p1: TrendlinePoint;
  p2: TrendlinePoint;
  color: string;
  bgColor?: string;
  lineWidth?: number;
  lineStyle?: DrawingLineStyle;
  extendLeft?: boolean;
  extendRight?: boolean;
  locked?: boolean;
  hidden?: boolean;
}

export interface PositionAnalysisDrawing {
  id: string;
  type: 'buy_analysis' | 'sell_analysis';
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryTime: number;
  endTime: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: number;
  lotSize?: number;
  entryColor?: string;
  slColor?: string;
  tpColor?: string;
  fillOpacity?: number;
  lineWidth?: number;
  lineStyle?: DrawingLineStyle;
  locked?: boolean;
  hidden?: boolean;
}

export type VectorDrawingType = Exclude<
  DrawingToolType,
  | 'cursor'
  | 'cursor_dot'
  | 'cursor_arrow'
  | 'eraser'
  | 'hline'
  | 'trendline'
  | 'buy_analysis'
  | 'sell_analysis'
>;

export interface VectorDrawing {
  id: string;
  type: VectorDrawingType;
  symbol: string;
  points: TrendlinePoint[];
  color: string;
  bgColor?: string;
  lineWidth: number;
  lineStyle: DrawingLineStyle;
  fillOpacity: number;
  extendLeft?: boolean;
  extendRight?: boolean;
  locked?: boolean;
  hidden?: boolean;
  text?: string;
  imageDataUrl?: string;
  tableRows?: Array<{label: string; value: string}>;
  fibLevels?: FibLevelConfig[];
  gannAngles?: GannAngleConfig[];
}

export type ChartDrawing =
  | HorizontalLineDrawing
  | TrendlineDrawing
  | PositionAnalysisDrawing
  | VectorDrawing;

export type DemoOrderType =
  | 'market'
  | 'buy_limit'
  | 'sell_limit'
  | 'buy_stop'
  | 'sell_stop';

export interface PendingDemoOrder {
  id: string;
  symbol: string;
  orderType: Exclude<DemoOrderType, 'market'>;
  direction: 'BUY' | 'SELL';
  triggerPrice: number;
  lotSize: number;
  stopLoss: number;
  takeProfit: number;
  riskPercent: number;
  estimatedProfit: number;
  estimatedLoss: number;
  riskReward: number;
  dataSource: DataSourceType;
  createdAt: number;
  note?: string;
}

export interface VirtualDemoPosition {
  id: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  orderType?: DemoOrderType;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
  riskReward: number;
  usedMargin?: number;
  status: 'open' | 'closed';
  exitPrice?: number;
  closedReason?: 'manual' | 'sl' | 'tp';
  virtualPnL: number;
  dataSource: DataSourceType;
  openedAt: number;
  closedAt?: number;
  note?: string;
}

export interface DemoUserProfile {
  id: string;
  name: string;
  startingBalance: number;
  balance: number;
  positions: VirtualDemoPosition[];
  pendingOrders: PendingDemoOrder[];
  createdAt: number;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  titleBn: string;
  summary: string;
  summaryBn: string;
  category: MarketCategory | 'macro';
  relatedSymbol: string;
  impact: 'high' | 'medium' | 'low';
  publishedAt: string;
  source: string;
  url: string;
  isLiveFeed?: boolean;
}

export interface EconomicEventItem {
  id: string;
  title: string;
  currency: string;
  impact: 'high' | 'medium' | 'low';
  scheduledTime: string;
  forecast: string;
  previous: string;
}

export interface UserWatchlist {
  id: string;
  name: string;
  symbols: string[];
}

export type WatchlistViewMode = 'compact' | 'detailed';

export type RightPanelTab =
  | 'watchlist'
  | 'order'
  | 'alerts'
  | 'layers'
  | 'news'
  | 'calendar'
  | 'notifications'
  | 'community'
  | 'help';

export interface AppNotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  kind: 'alert' | 'system';
}

