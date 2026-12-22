import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import dotenv from 'dotenv';
import type {
  CandlePoint,
  DataSourceType,
  EconomicEventItem,
  MarketCategory,
  MarketInstrument,
  MarketNewsItem,
  MarketOpenStatus,
  MarketQuote,
  Timeframe,
} from './src/types/market.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const BASE_INSTRUMENTS: MarketInstrument[] = [
  {symbol: 'XAUUSD', name: 'Gold / US Dollar', category: 'bullion', decimals: 2, contractSize: 100, basePrice: 2648.5},
  {symbol: 'XAGUSD', name: 'Silver / US Dollar', category: 'bullion', decimals: 3, contractSize: 5000, basePrice: 31.42},
  {symbol: 'EURUSD', name: 'Euro / US Dollar', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 1.0584},
  {symbol: 'GBPUSD', name: 'British Pound / US Dollar', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 1.2715},
  {symbol: 'USDJPY', name: 'US Dollar / Japanese Yen', category: 'forex', decimals: 3, contractSize: 100000, basePrice: 151.45},
  {symbol: 'USDCHF', name: 'US Dollar / Swiss Franc', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 0.881},
  {symbol: 'AUDUSD', name: 'Australian Dollar / US Dollar', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 0.6425},
  {symbol: 'USDCAD', name: 'US Dollar / Canadian Dollar', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 1.412},
  {symbol: 'NZDUSD', name: 'New Zealand Dollar / US Dollar', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 0.584},
  {symbol: 'BTCUSD', name: 'Bitcoin / US Dollar', category: 'crypto', decimals: 2, contractSize: 1, basePrice: 96420.0},
  {symbol: 'ETHUSD', name: 'Ethereum / US Dollar', category: 'crypto', decimals: 2, contractSize: 1, basePrice: 3685.0},
  {symbol: 'EURJPY', name: 'Euro / Japanese Yen', category: 'forex', decimals: 3, contractSize: 100000, basePrice: 160.25},
  {symbol: 'GBPJPY', name: 'British Pound / Japanese Yen', category: 'forex', decimals: 3, contractSize: 100000, basePrice: 192.6},
  {symbol: 'EURGBP', name: 'Euro / British Pound', category: 'forex', decimals: 5, contractSize: 100000, basePrice: 0.8325},
];

const EXTRA_KNOWN_INSTRUMENTS: Record<string, MarketInstrument> = {
  SOLUSD: {symbol: 'SOLUSD', name: 'Solana / US Dollar', category: 'crypto', decimals: 2, contractSize: 1, basePrice: 218.5},
  BNBUSD: {symbol: 'BNBUSD', name: 'BNB / US Dollar', category: 'crypto', decimals: 2, contractSize: 1, basePrice: 695.0},
  XRPUSD: {symbol: 'XRPUSD', name: 'XRP / US Dollar', category: 'crypto', decimals: 4, contractSize: 1, basePrice: 2.38},
  ADAUSD: {symbol: 'ADAUSD', name: 'Cardano / US Dollar', category: 'crypto', decimals: 4, contractSize: 1, basePrice: 1.06},
  XPTUSD: {symbol: 'XPTUSD', name: 'Platinum / US Dollar', category: 'bullion', decimals: 2, contractSize: 50, basePrice: 942.0},
};

const TIMEFRAME_SECONDS: Record<Timeframe, number> = {
  '1m': 60,
  '2m': 120,
  '3m': 180,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '2h': 7200,
  '4h': 14400,
  '6h': 21600,
  '12h': 43200,
  '1d': 86400,
  '3d': 259200,
  '1w': 604800,
  '1M': 2592000,
};

const KRAKEN_INTERVAL: Partial<Record<Timeframe, number>> = {
  '1m': 1,
  '5m': 5,
  '15m': 15,
  '30m': 30,
  '1h': 60,
  '4h': 240,
  '1d': 1440,
  '1w': 10080,
};

const KRAKEN_PAIR_MAP: Record<string, string> = {
  BTCUSD: 'XBTUSD',
  ETHUSD: 'ETHUSD',
};

const COINBASE_PRODUCT_MAP: Record<string, string> = {
  BTCUSD: 'BTC-USD',
  ETHUSD: 'ETH-USD',
};

const COINBASE_GRANULARITY: Partial<Record<Timeframe, number>> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1h': 3600,
  '6h': 21600,
  '1d': 86400,
};

// Twelve Data is an optional market-data adapter for metals and FX.
// Public display must only be enabled when the account's plan explicitly permits redistribution.
const TWELVE_DATA_API_KEY = process.env.TWELVE_DATA_API_KEY?.trim() || '';
const TWELVE_DATA_PUBLIC_DISPLAY_LICENSED = process.env.TWELVE_DATA_PUBLIC_DISPLAY_LICENSED === 'true';
const TWELVE_DATA_CACHE_MS = Math.max(30_000, Number(process.env.TWELVE_DATA_CACHE_MS) || 60_000);
const TWELVE_DATA_SYMBOL_MAP: Record<string, string> = {
  XAUUSD: 'XAU/USD',
  XAGUSD: 'XAG/USD',
  EURUSD: 'EUR/USD',
  GBPUSD: 'GBP/USD',
  USDJPY: 'USD/JPY',
  USDCHF: 'USD/CHF',
  AUDUSD: 'AUD/USD',
  USDCAD: 'USD/CAD',
  NZDUSD: 'NZD/USD',
  EURJPY: 'EUR/JPY',
  GBPJPY: 'GBP/JPY',
  EURGBP: 'EUR/GBP',
  XPTUSD: 'XPT/USD',
};
const TWELVE_DATA_INTERVAL: Partial<Record<Timeframe, string>> = {
  '1m': '1min', '5m': '5min', '15m': '15min', '30m': '30min',
  '1h': '1h', '2h': '2h', '4h': '4h', '1d': '1day', '1w': '1week', '1M': '1month',
};
const twelveQuoteCache = new Map<string, CacheEntry<MarketQuote>>();
const twelveCandleCache = new Map<string, CacheEntry<CandlePoint[]>>();

function twelveDataEnabled(): boolean {
  const isProduction = process.env.NODE_ENV === 'production';
  const manuallyEnabled = process.env.TWELVE_DATA_ENABLED !== 'false';
  // Twelve Data can be paused to protect API quotas. Production still requires redistribution approval.
  return Boolean(manuallyEnabled && TWELVE_DATA_API_KEY && (!isProduction || TWELVE_DATA_PUBLIC_DISPLAY_LICENSED));
}

async function fetchTwelveDataJson(url: URL): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, {signal: controller.signal, headers: {Accept: 'application/json'}});
    if (!response.ok) return null;
    const payload = await response.json();
    if (!payload || payload.status === 'error' || payload.code) return null;
    return payload;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function toUnixSeconds(value: unknown): number {
  if (typeof value === 'number') return Math.floor(value > 10_000_000_000 ? value / 1000 : value);
  const parsed = Date.parse(String(value ?? ''));
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : Math.floor(Date.now() / 1000);
}

function toUnixSecondsStrict(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.floor(value > 10_000_000_000 ? value / 1000 : value);
  }
  const raw = String(value ?? '').trim();
  if (!raw) return NaN;
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const numeric = Number(raw);
    return Math.floor(numeric > 10_000_000_000 ? numeric / 1000 : numeric);
  }
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : NaN;
}

// BIQUOTE_SERVER_ADAPTER
const BIQUOTE_INTERVAL: Partial<Record<Timeframe, string>> = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1h': '1h',
  '4h': '4h',
  '1d': '1d',
};

const BIQUOTE_SYMBOLS = new Set(['XAUUSD', 'XAGUSD']);

async function fetchBiquoteJson(url: string): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {Accept: 'application/json'},
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBiquoteQuote(inst: MarketInstrument): Promise<MarketQuote | null> {
  if (!BIQUOTE_SYMBOLS.has(inst.symbol)) return null;

  const data = await fetchBiquoteJson(`https://biquote.io/api/${inst.symbol}`);
  if (!data || (data.symbol && data.symbol !== inst.symbol)) return null;

  const bid = Number(data.bid);
  const ask = Number(data.ask);
  const mid = Number(data.mid);
  const changePercent = Number(data.dayDiffPercent);
  const updatedAt = data.timestamp ? Date.parse(data.timestamp) : NaN;
  const age = Number(data.quoteAgeSeconds);

  if (
    !Number.isFinite(bid) || !Number.isFinite(ask) ||
    !Number.isFinite(mid) || !Number.isFinite(changePercent) ||
    !Number.isFinite(updatedAt) ||
    bid <= 0 || ask < bid || mid <= 0 ||
    data.stale === true ||
    (Number.isFinite(age) && age > 120) ||
    Date.now() - updatedAt > 120_000 ||
    updatedAt > Date.now() + 60_000
  ) {
    return null;
  }

  const previousPrice = mid / (1 + changePercent / 100);
  const high = Number(data.high);
  const low = Number(data.low);

  return {
    symbol: inst.symbol,
    name: inst.name,
    category: inst.category,
    price: Number(mid.toFixed(inst.decimals)),
    bid: Number(bid.toFixed(inst.decimals)),
    ask: Number(ask.toFixed(inst.decimals)),
    change24h: Number((mid - previousPrice).toFixed(inst.decimals)),
    changePercent24h: Number(changePercent.toFixed(2)),
    high24h: Number((Number.isFinite(high) && high > 0 ? high : mid).toFixed(inst.decimals)),
    low24h: Number((Number.isFinite(low) && low > 0 ? low : mid).toFixed(inst.decimals)),
    high52w: null,
    low52w: null,
    volume24h: null,
    marketStatus: data.marketState === 'open' ? 'open' : 'closed',
    decimals: inst.decimals,
    contractSize: inst.contractSize,
    dataSource: 'indicative',
    updatedAt,
  };
}

async function fetchBiquoteCandles(
  symbol: string,
  timeframe: Timeframe,
  limit: number
): Promise<CandlePoint[] | null> {
  const interval = BIQUOTE_INTERVAL[timeframe];
  if (!BIQUOTE_SYMBOLS.has(symbol) || !interval) return null;

  const safeLimit = Math.max(30, Math.min(500, limit));
  const url = `https://biquote.io/api/${symbol}/ohlc?interval=${interval}&limit=${safeLimit}`;
  const data = await fetchBiquoteJson(url);

  if (
    !data ||
    (data.symbol && data.symbol !== symbol) ||
    !Array.isArray(data.bars) ||
    data.bars.length === 0
  ) {
    return null;
  }

  const candles = data.bars.map((bar: any) => ({
    time: toUnixSecondsStrict(bar.openTime),
    open: Number(bar.open),
    high: Number(bar.high),
    low: Number(bar.low),
    close: Number(bar.close),
    volume: Number(bar.tickVolume ?? bar.volume ?? 0),
  })).filter((bar: CandlePoint) =>
    Number.isFinite(bar.time) &&
    Number.isFinite(bar.open) &&
    Number.isFinite(bar.high) &&
    Number.isFinite(bar.low) &&
    Number.isFinite(bar.close) &&
    Number.isFinite(bar.volume) &&
    bar.time > 0 &&
    bar.open > 0 &&
    bar.high > 0 &&
    bar.low > 0 &&
    bar.close > 0 &&
    bar.high >= bar.low &&
    bar.high >= Math.max(bar.open, bar.close) &&
    bar.low <= Math.min(bar.open, bar.close)
  ).sort((a: CandlePoint, b: CandlePoint) => a.time - b.time);

  if (candles.length === 0) return null;
  return candles.slice(-safeLimit);
}
async function fetchTwelveDataCandles(symbol: string, timeframe: Timeframe, limit: number): Promise<CandlePoint[] | null> {
  const providerSymbol = TWELVE_DATA_SYMBOL_MAP[symbol];
  const interval = TWELVE_DATA_INTERVAL[timeframe];
  if (!twelveDataEnabled() || !providerSymbol || !interval) return null;
  const key = `${symbol}:${timeframe}:${limit}`;
  const cached = twelveCandleCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  const url = new URL('https://api.twelvedata.com/time_series');
  url.search = new URLSearchParams({
    symbol: providerSymbol, interval, outputsize: String(limit), order: 'ASC', timezone: 'UTC',
    apikey: TWELVE_DATA_API_KEY,
  }).toString();
  const payload = await fetchTwelveDataJson(url);
  if (!Array.isArray(payload?.values) || payload.values.length === 0) return null;
  const candles = payload.values.map((row: any) => ({
    time: toUnixSeconds(row.datetime),
    open: Number(row.open), high: Number(row.high), low: Number(row.low), close: Number(row.close),
    volume: Number(row.volume ?? 0),
  })).filter((c: CandlePoint) => Number.isFinite(c.open) && Number.isFinite(c.high) && Number.isFinite(c.low) && Number.isFinite(c.close));
  if (!candles.length) return null;
  twelveCandleCache.set(key, {data: candles, expiresAt: Date.now() + TWELVE_DATA_CACHE_MS});
  return candles;
}

async function fetchTwelveDataQuote(inst: MarketInstrument): Promise<MarketQuote | null> {
  const providerSymbol = TWELVE_DATA_SYMBOL_MAP[inst.symbol];
  if (!twelveDataEnabled() || !providerSymbol) return null;
  const cached = twelveQuoteCache.get(inst.symbol);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  const url = new URL('https://api.twelvedata.com/quote');
  url.search = new URLSearchParams({symbol: providerSymbol, apikey: TWELVE_DATA_API_KEY, interval: '1min'}).toString();
  const data = await fetchTwelveDataJson(url);
  const price = Number(data?.close ?? data?.price);
  if (!Number.isFinite(price) || price <= 0) return null;
  const previous = Number(data?.previous_close ?? data?.open ?? price);
  const change = Number(data?.change ?? (price - previous));
  const percent = Number(data?.percent_change ?? (previous ? change / previous * 100 : 0));
  const high = Number(data?.high ?? price);
  const low = Number(data?.low ?? price);
  const spread = getDefaultSpread(inst);
  const quote: MarketQuote = {
    symbol: inst.symbol, name: inst.name, category: inst.category,
    price: Number(price.toFixed(inst.decimals)),
    bid: Number((price - spread / 2).toFixed(inst.decimals)),
    ask: Number((price + spread / 2).toFixed(inst.decimals)),
    change24h: Number(change.toFixed(inst.decimals)),
    changePercent24h: Number(percent.toFixed(2)),
    high24h: Number(high.toFixed(inst.decimals)), low24h: Number(low.toFixed(inst.decimals)),
    high52w: null, low52w: null, volume24h: Number.isFinite(Number(data?.volume)) ? Number(data.volume) : null,
    marketStatus: getMarketOpenStatus(inst.category), decimals: inst.decimals, contractSize: inst.contractSize,
    dataSource: 'real', updatedAt: toUnixSeconds(data?.timestamp ?? data?.datetime) * 1000,
  };
  twelveQuoteCache.set(inst.symbol, {data: quote, expiresAt: Date.now() + TWELVE_DATA_CACHE_MS});
  return quote;
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const candleCache = new Map<string, CacheEntry<{dataSource: DataSourceType; candles: CandlePoint[]}>>();
const quoteCache = new Map<string, CacheEntry<MarketQuote>>();
const range52wCache = new Map<string, CacheEntry<{high52w: number; low52w: number}>>();
let newsCache: CacheEntry<MarketNewsItem[]> | null = null;

function getMarketOpenStatus(category: MarketCategory): MarketOpenStatus {
  if (category === 'crypto') return 'open';
  const now = new Date();
  const day = now.getUTCDay(); // 0 = Sun, 5 = Fri, 6 = Sat
  const hour = now.getUTCHours();
  if (day === 6) return 'closed';
  if (day === 5 && hour >= 22) return 'closed';
  if (day === 0 && hour < 22) return 'closed';
  return 'open';
}

function getDefaultSpread(inst: MarketInstrument): number {
  if (inst.symbol === 'XAUUSD') return 0.28;
  if (inst.symbol === 'XAGUSD') return 0.024;
  if (inst.category === 'forex') {
    return inst.decimals === 3 ? 0.015 : 0.00014;
  }
  return inst.basePrice * 0.0004;
}

function resolveInstrument(symbol: string): MarketInstrument {
  const clean = symbol.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const foundBase = BASE_INSTRUMENTS.find((i) => i.symbol === clean);
  if (foundBase) return foundBase;
  const foundKnown = EXTRA_KNOWN_INSTRUMENTS[clean];
  if (foundKnown) return foundKnown;

  const category: MarketCategory =
    clean.startsWith('XAU') || clean.startsWith('XAG') || clean.startsWith('XPT')
      ? 'bullion'
      : clean.includes('BTC') || clean.includes('ETH') || clean.includes('SOL') || clean.includes('DOGE')
      ? 'crypto'
      : 'forex';
  const decimals = category === 'forex' ? (clean.includes('JPY') ? 3 : 5) : 2;
  const basePrice = category === 'forex' ? (clean.includes('JPY') ? 148.5 : 1.125) : 120.0;
  return {
    symbol: clean || 'XAUUSD',
    name: `${clean} Custom Pair`,
    category,
    decimals,
    contractSize: category === 'forex' ? 100000 : 1,
    basePrice,
    isCustom: true,
  };
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function getVolatilityFactor(category: MarketCategory, timeframe: Timeframe): number {
  const tfMultiplier: Record<Timeframe, number> = {
    '1m': 0.0005,
    '2m': 0.0007,
    '3m': 0.00085,
    '5m': 0.001,
    '15m': 0.0016,
    '30m': 0.0022,
    '1h': 0.0032,
    '2h': 0.0044,
    '4h': 0.006,
    '6h': 0.0072,
    '12h': 0.009,
    '1d': 0.011,
    '3d': 0.016,
    '1w': 0.022,
    '1M': 0.036,
  };
  const assetScale = category === 'crypto' ? 1.65 : category === 'bullion' ? 1.15 : 0.55;
  return tfMultiplier[timeframe] * assetScale;
}

function getSimulatedSpotPrice(instrument: MarketInstrument, nowMs = Date.now()): number {
  const symbolHash = instrument.symbol
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0);
  const tSec = nowMs / 1000;
  // Smooth continuous real-time price wave + micro-tick shared identically by quotes & all candle timeframes
  const macroWave =
    Math.sin(tSec / 1800 + symbolHash * 0.37) * 0.0042 +
    Math.cos(tSec / 420 + symbolHash * 0.71) * 0.0018;
  const microTick =
    Math.sin(tSec * 1.15 + symbolHash) * 0.00045 +
    Math.cos(tSec * 2.4 + symbolHash * 1.3) * 0.00022;
  const assetScale =
    instrument.category === 'crypto' ? 1.5 : instrument.category === 'bullion' ? 1.1 : 0.45;
  const raw = instrument.basePrice * (1 + (macroWave + microTick) * assetScale);
  return Number(raw.toFixed(instrument.decimals));
}

function generateSimulatedCandles(
  instrument: MarketInstrument,
  timeframe: Timeframe,
  limit = 220
): CandlePoint[] {
  const step = TIMEFRAME_SECONDS[timeframe];
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  const currentBucket = Math.floor(nowSec / step) * step;
  const vol = getVolatilityFactor(instrument.category, timeframe);
  const symbolHash = instrument.symbol
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0);

  const rawChanges: number[] = [];
  for (let i = 0; i < limit; i++) {
    const t = currentBucket - (limit - 1 - i) * step;
    const bucketSeed = Math.floor(t / step) + symbolHash;
    const n1 = seededNoise(bucketSeed) - 0.495;
    const n2 = seededNoise(bucketSeed * 3 + 11) - 0.5;
    const hourUtc = new Date(t * 1000).getUTCHours();
    const sessionBoost = hourUtc >= 7 && hourUtc <= 17 ? 1.25 : 0.85;
    rawChanges.push((n1 * 0.8 + n2 * 0.4) * vol * sessionBoost);
  }

  // Anchor the historical series so its final close lands seamlessly at the live spot price
  const liveSpot = getSimulatedSpotPrice(instrument, nowMs);
  const netMove = rawChanges.reduce((a, b) => a + b, 0);
  let price = liveSpot / Math.exp(netMove);

  const candles: CandlePoint[] = [];
  for (let i = 0; i < limit; i++) {
    const t = currentBucket - (limit - 1 - i) * step;
    const bucketSeed = Math.floor(t / step) + symbolHash;
    const open = price;
    let close = i === limit - 1 ? liveSpot : open * Math.exp(rawChanges[i]);

    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const wickUp = bodyMax * seededNoise(bucketSeed + 91) * vol * 0.48;
    const wickDown = bodyMin * seededNoise(bucketSeed + 173) * vol * 0.48;
    const high = Math.max(bodyMax + wickUp, close);
    const low = Math.max(0.0001, Math.min(bodyMin - wickDown, close));
    const volume = Math.round(
      (500 + seededNoise(bucketSeed + 251) * 4200) *
        (instrument.category === 'crypto' ? 12 : 1)
    );

    const round = (v: number) => Number(v.toFixed(instrument.decimals));
    candles.push({
      time: t,
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
      volume,
    });
    price = close;
  }

  return candles;
}

async function fetchKrakenCandles(
  symbol: string,
  timeframe: Timeframe,
  limit: number
): Promise<CandlePoint[] | null> {
  const pair = KRAKEN_PAIR_MAP[symbol];
  const interval = KRAKEN_INTERVAL[timeframe];
  if (!pair || !interval) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=${interval}`;
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) return null;

    const payload = await res.json() as {
      error?: string[];
      result?: Record<string, unknown>;
    };

    if (payload.error?.length || !payload.result) return null;

    const key = Object.keys(payload.result).find((item) => item !== 'last');
    if (!key) return null;

    const rows = payload.result[key] as unknown[][];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const candles = rows.map((row) => ({
      time: Number(row[0]),
      open: Number(row[1]),
      high: Number(row[2]),
      low: Number(row[3]),
      close: Number(row[4]),
      volume: Number(row[6]),
    })).filter((c) =>
      Number.isFinite(c.time) &&
      Number.isFinite(c.open) && c.open > 0 &&
      Number.isFinite(c.high) && c.high > 0 &&
      Number.isFinite(c.low) && c.low > 0 &&
      Number.isFinite(c.close) && c.close > 0 &&
      Number.isFinite(c.volume) && c.volume >= 0
    ).sort((a, b) => a.time - b.time);

    return candles.slice(-limit);
  } catch (error) {
    console.warn(`[Kraken] ${symbol} candles error:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCoinbaseCandles(
  symbol: string,
  timeframe: Timeframe,
  limit: number
): Promise<CandlePoint[] | null> {
  const product = COINBASE_PRODUCT_MAP[symbol];
  const granularity = COINBASE_GRANULARITY[timeframe];
  if (!product || !granularity) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `https://api.exchange.coinbase.com/products/${product}/candles?granularity=${granularity}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {Accept: 'application/json'},
    });
    if (!res.ok) return null;

    const rows = await res.json() as number[][];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const candles = rows.map((row) => ({
      time: Number(row[0]),
      low: Number(row[1]),
      high: Number(row[2]),
      open: Number(row[3]),
      close: Number(row[4]),
      volume: Number(row[5]),
    })).filter((c) =>
      Number.isFinite(c.time) &&
      Number.isFinite(c.open) && c.open > 0 &&
      Number.isFinite(c.high) && c.high > 0 &&
      Number.isFinite(c.low) && c.low > 0 &&
      Number.isFinite(c.close) && c.close > 0 &&
      Number.isFinite(c.volume) && c.volume >= 0
    ).sort((a, b) => a.time - b.time);

    return candles.slice(-limit);
  } catch (error) {
    console.warn(`[Coinbase] ${symbol} candles error:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchKraken52WeekRange(
  symbol: string
): Promise<{high52w: number; low52w: number} | null> {
  const pair = KRAKEN_PAIR_MAP[symbol];
  if (!pair) return null;

  const cached = range52wCache.get(symbol);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=10080`;
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) return null;

    const payload = await res.json() as {
      error?: string[];
      result?: Record<string, unknown>;
    };

    if (payload.error?.length || !payload.result) return null;

    const key = Object.keys(payload.result).find((item) => item !== 'last');
    if (!key) return null;

    const rows = payload.result[key] as unknown[][];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const weekly = rows.slice(-52).map((row) => ({
      high: Number(row[2]),
      low: Number(row[3]),
    })).filter((c) =>
      Number.isFinite(c.high) && c.high > 0 &&
      Number.isFinite(c.low) && c.low > 0
    );

    if (weekly.length === 0) return null;

    const payloadRange = {
      high52w: Math.max(...weekly.map((c) => c.high)),
      low52w: Math.min(...weekly.map((c) => c.low)),
    };

    range52wCache.set(symbol, {
      data: payloadRange,
      expiresAt: Date.now() + 300_000,
    });

    return payloadRange;
  } catch (error) {
    console.warn(`[Kraken] ${symbol} 52-week range error:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

type CryptoTicker = {
  price: number;
  bid: number;
  ask: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
};

async function fetchKrakenTicker(symbol: string): Promise<CryptoTicker | null> {
  const pair = KRAKEN_PAIR_MAP[symbol];
  if (!pair) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `https://api.kraken.com/0/public/Ticker?pair=${pair}`;
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) return null;

    const payload = await res.json() as {
      error?: string[];
      result?: Record<string, {
        a?: string[];
        b?: string[];
        c?: string[];
        h?: string[];
        l?: string[];
        o?: string;
        v?: string[];
      }>;
    };

    if (payload.error?.length || !payload.result) return null;

    const key = Object.keys(payload.result).find((item) => item !== 'last');
    if (!key) return null;

    const t = payload.result[key];
    const price = Number(t.c?.[0]);
    const bid = Number(t.b?.[0]);
    const ask = Number(t.a?.[0]);
    const open = Number(t.o);
    const high24h = Number(t.h?.[1] ?? t.h?.[0]);
    const low24h = Number(t.l?.[1] ?? t.l?.[0]);
    const volume24h = Number(t.v?.[1] ?? t.v?.[0]);

    if (![price, bid, ask, open, high24h, low24h, volume24h].every(Number.isFinite) ||
        price <= 0 || bid <= 0 || ask <= 0 || open <= 0 ||
        high24h <= 0 || low24h <= 0 || volume24h < 0) {
      return null;
    }

    const change24h = price - open;

    return {
      price, bid, ask, change24h,
      changePercent24h: (change24h / open) * 100,
      high24h, low24h, volume24h,
    };
  } catch (error) {
    console.warn(`[Kraken] ${symbol} ticker error:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCoinbaseTicker(symbol: string): Promise<CryptoTicker | null> {
  const product = COINBASE_PRODUCT_MAP[symbol];
  if (!product) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const base = `https://api.exchange.coinbase.com/products/${product}`;
    const [tickerRes, statsRes] = await Promise.all([
      fetch(`${base}/ticker`, {
        signal: controller.signal,
        headers: {Accept: 'application/json'},
      }),
      fetch(`${base}/stats`, {
        signal: controller.signal,
        headers: {Accept: 'application/json'},
      }),
    ]);

    if (!tickerRes.ok || !statsRes.ok) return null;

    const ticker = await tickerRes.json() as {
      price?: string;
      bid?: string;
      ask?: string;
      volume?: string;
    };
    const stats = await statsRes.json() as {
      open?: string;
      high?: string;
      low?: string;
      last?: string;
      volume?: string;
    };

    const price = Number(ticker.price);
    const bid = Number(ticker.bid);
    const ask = Number(ticker.ask);
    const open = Number(stats.open);
    const high24h = Number(stats.high);
    const low24h = Number(stats.low);
    const volume24h = Number(stats.volume ?? ticker.volume);

    if (![price, bid, ask, open, high24h, low24h, volume24h].every(Number.isFinite) ||
        price <= 0 || bid <= 0 || ask <= 0 || open <= 0 ||
        high24h <= 0 || low24h <= 0 || volume24h < 0) {
      return null;
    }

    const change24h = price - open;

    return {
      price, bid, ask, change24h,
      changePercent24h: (change24h / open) * 100,
      high24h, low24h, volume24h,
    };
  } catch (error) {
    console.warn(`[Coinbase] ${symbol} ticker error:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getCandlesForSymbol(
  symbol: string,
  timeframe: Timeframe,
  limit = 260
): Promise<{dataSource: DataSourceType; candles: CandlePoint[]}> {
  const instrument = resolveInstrument(symbol);
  const cacheKey = `${instrument.symbol}:${timeframe}:${limit}`;
  const cached = candleCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  if (KRAKEN_PAIR_MAP[instrument.symbol]) {
    let realCandles = await fetchKrakenCandles(instrument.symbol, timeframe, limit);

    if (!realCandles || realCandles.length === 0) {
      console.warn(`[Crypto] Kraken unavailable for ${instrument.symbol}; trying Coinbase backup.`);
      realCandles = await fetchCoinbaseCandles(instrument.symbol, timeframe, limit);
    }

    if (realCandles && realCandles.length > 0) {
      const payload = {dataSource: 'real' as DataSourceType, candles: realCandles};
      candleCache.set(cacheKey, {data: payload, expiresAt: Date.now() + 15000});
      return payload;
    }
  }

  const biquoteCandles = await fetchBiquoteCandles(instrument.symbol, timeframe, limit);
  if (biquoteCandles && biquoteCandles.length > 0) {
    const payload = {dataSource: 'indicative' as DataSourceType, candles: biquoteCandles};
    candleCache.set(cacheKey, {data: payload, expiresAt: Date.now() + 15000});
    return payload;
  }

  const providerCandles = await fetchTwelveDataCandles(instrument.symbol, timeframe, limit);
  if (providerCandles && providerCandles.length > 0) {
    const payload = {dataSource: 'real' as DataSourceType, candles: providerCandles};
    candleCache.set(cacheKey, {data: payload, expiresAt: Date.now() + TWELVE_DATA_CACHE_MS});
    return payload;
  }

  const simulated = generateSimulatedCandles(instrument, timeframe, limit);
  const payload = {dataSource: 'simulated' as DataSourceType, candles: simulated};
  candleCache.set(cacheKey, {data: payload, expiresAt: Date.now() + 15000});
  return payload;
}

async function getQuotes(extraSymbols: string[] = []): Promise<MarketQuote[]> {
  const seen = new Set<string>();
  const list: MarketInstrument[] = [];

  for (const inst of BASE_INSTRUMENTS) {
    seen.add(inst.symbol);
    list.push(inst);
  }

  for (const rawSym of extraSymbols) {
    const inst = resolveInstrument(rawSym);
    if (!seen.has(inst.symbol)) {
      seen.add(inst.symbol);
      list.push(inst);
    }
  }

  return Promise.all(
    list.map(async (inst) => {
      const cached = quoteCache.get(inst.symbol);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.data;
      }

      const krakenPair = KRAKEN_PAIR_MAP[inst.symbol];
      if (krakenPair) {
        const [krakenTicker, range52w] = await Promise.all([
          fetchKrakenTicker(inst.symbol),
          fetchKraken52WeekRange(inst.symbol),
        ]);

        let ticker = krakenTicker;
        if (!ticker) {
          console.warn(`[Crypto] Kraken ticker unavailable for ${inst.symbol}; trying Coinbase backup.`);
          ticker = await fetchCoinbaseTicker(inst.symbol);
        }

        if (ticker) {
          const quote: MarketQuote = {
            symbol: inst.symbol,
            name: inst.name,
            category: inst.category,
            price: Number(ticker.price.toFixed(inst.decimals)),
            bid: Number(ticker.bid.toFixed(inst.decimals)),
            ask: Number(ticker.ask.toFixed(inst.decimals)),
            change24h: Number(ticker.change24h.toFixed(inst.decimals)),
            changePercent24h: Number(ticker.changePercent24h.toFixed(2)),
            high24h: Number(ticker.high24h.toFixed(inst.decimals)),
            low24h: Number(ticker.low24h.toFixed(inst.decimals)),
            high52w: range52w ? Number(range52w.high52w.toFixed(inst.decimals)) : null,
            low52w: range52w ? Number(range52w.low52w.toFixed(inst.decimals)) : null,
            volume24h: Number(ticker.volume24h.toFixed(2)),
            marketStatus: 'open',
            decimals: inst.decimals,
            contractSize: inst.contractSize,
            dataSource: 'real',
            updatedAt: Date.now(),
          };
          quoteCache.set(inst.symbol, {data: quote, expiresAt: Date.now() + 5000});
          return quote;
        }
      }

      const biquoteQuote = await fetchBiquoteQuote(inst);
      if (biquoteQuote) {
        quoteCache.set(inst.symbol, {data: biquoteQuote, expiresAt: Date.now() + 10000});
        return biquoteQuote;
      }

      const providerQuote = await fetchTwelveDataQuote(inst);
      if (providerQuote) {
        quoteCache.set(inst.symbol, {data: providerQuote, expiresAt: Date.now() + TWELVE_DATA_CACHE_MS});
        return providerQuote;
      }

      const simCandles = generateSimulatedCandles(inst, '1h', 24);
      const spotPrice = getSimulatedSpotPrice(inst);
      const firstOpen = simCandles[0].open;
      const high24h = Math.max(...simCandles.map((c) => c.high), spotPrice);
      const low24h = Math.min(...simCandles.map((c) => c.low), spotPrice);
      const change24h = spotPrice - firstOpen;
      const changePercent24h = (change24h / firstOpen) * 100;
      const halfSpread = getDefaultSpread(inst) / 2;

      const quote: MarketQuote = {
        symbol: inst.symbol,
        name: inst.name,
        category: inst.category,
        price: Number(spotPrice.toFixed(inst.decimals)),
        bid: Number((spotPrice - halfSpread).toFixed(inst.decimals)),
        ask: Number((spotPrice + halfSpread).toFixed(inst.decimals)),
        change24h: Number(change24h.toFixed(inst.decimals)),
        changePercent24h: Number(changePercent24h.toFixed(2)),
        high24h: Number(high24h.toFixed(inst.decimals)),
        low24h: Number(low24h.toFixed(inst.decimals)),
        // Never fabricate 52-week historical range when licensed provider is not connected
        high52w: null,
        low52w: null,
        volume24h: null,
        marketStatus: getMarketOpenStatus(inst.category),
        decimals: inst.decimals,
        contractSize: inst.contractSize,
        dataSource: 'simulated',
        updatedAt: Date.now(),
      };
      quoteCache.set(inst.symbol, {data: quote, expiresAt: Date.now() + 10000});
      return quote;
    })
  );
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function inferRelatedSymbol(text: string, fallback: string): string {
  const upper = text.toUpperCase();
  if (upper.includes('GOLD') || upper.includes('XAU')) return 'XAUUSD';
  if (upper.includes('SILVER') || upper.includes('XAG')) return 'XAGUSD';
  if (upper.includes('BITCOIN') || upper.includes('BTC')) return 'BTCUSD';
  if (upper.includes('ETHEREUM') || upper.includes('ETH')) return 'ETHUSD';
  if (upper.includes('EUR/USD') || upper.includes('EURO')) return 'EURUSD';
  if (upper.includes('GBP') || upper.includes('STERLING')) return 'GBPUSD';
  if (upper.includes('JPY') || upper.includes('YEN')) return 'USDJPY';
  return fallback;
}

async function fetchRssFeed(
  url: string,
  sourceName: string,
  defaultCategory: MarketCategory | 'macro',
  defaultSymbol: string
): Promise<MarketNewsItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {'User-Agent': 'SmartBullionFX/1.0'},
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items: MarketNewsItem[] = [];
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
    for (const block of itemMatches.slice(0, 5)) {
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
      const pubMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

      const title = decodeXmlEntities(titleMatch?.[1] ?? '');
      const link = decodeXmlEntities(linkMatch?.[1] ?? '');
      const summary = decodeXmlEntities(descMatch?.[1] ?? '').slice(0, 220);
      const pubDate = pubMatch?.[1]?.trim() || new Date().toISOString();

      if (!title || !link.startsWith('http')) continue;
      items.push({
        id: `rss-${sourceName}-${Buffer.from(link).toString('base64url')}`,
        title,
        titleBn: title,
        summary: summary || title,
        summaryBn: summary || title,
        category: defaultCategory,
        relatedSymbol: inferRelatedSymbol(title, defaultSymbol),
        impact: 'medium',
        publishedAt: new Date(pubDate).toISOString(),
        source: sourceName,
        url: link,
        isLiveFeed: true,
      });
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const REFERENCE_NEWS_DESKS: MarketNewsItem[] = [
  {
    id: 'ref-reuters-commodities',
    title: 'Global Gold & Precious Metals Market Coverage',
    titleBn: 'বিশ্বব্যাপী স্বর্ণ ও মূল্যবান ধাতুর বাজার সংবাদ',
    summary:
      'Follow real-time bullion, central bank reserves, and macro metals headlines directly on Reuters Markets.',
    summaryBn: 'স্বর্ণের বাজার, কেন্দ্রীয় ব্যাংকের রিজার্ভ এবং মূল্যবান ধাতু সম্পর্কিত সামষ্টিক অর্থনৈতিক সংবাদ।',
    category: 'bullion',
    relatedSymbol: 'XAUUSD',
    impact: 'high',
    publishedAt: '2026-12-09T14:00:00Z',
    source: 'Reuters Markets',
    url: 'https://www.reuters.com/markets/commodities/',
    isLiveFeed: false,
  },
  {
    id: 'ref-reuters-fx',
    title: 'Major Currencies & Central Bank Policy Updates',
    titleBn: 'প্রধান মুদ্রা ও কেন্দ্রীয় ব্যাংকের নীতিগত আপডেট',
    summary:
      'Monitor EURUSD, GBPUSD, USDJPY, and G10 monetary policy developments from Reuters Currencies.',
    summaryBn: 'EURUSD, GBPUSD, USDJPY এবং G10 মুদ্রার নীতিগত পরিবর্তনের খবর।',
    category: 'forex',
    relatedSymbol: 'EURUSD',
    impact: 'high',
    publishedAt: '2026-12-09T12:00:00Z',
    source: 'Reuters Currencies',
    url: 'https://www.reuters.com/markets/currencies/',
    isLiveFeed: false,
  },
  {
    id: 'ref-kitco-silver',
    title: 'Silver & Industrial Precious Metals Spot Reports',
    titleBn: 'রুপা ও শিল্পে ব্যবহৃত মূল্যবান ধাতুর স্পট মার্কেট প্রতিবেদন',
    summary:
      'Access institutional silver commentary, gold-silver ratio briefs, and mining supply updates on Kitco.',
    summaryBn: 'রুপার বাজার বিশ্লেষণ, Gold-Silver Ratio এবং খনি থেকে সরবরাহের আপডেট।',
    category: 'bullion',
    relatedSymbol: 'XAGUSD',
    impact: 'medium',
    publishedAt: '2026-12-09T10:30:00Z',
    source: 'Kitco News',
    url: 'https://www.kitco.com/news/category/commodities/silver',
    isLiveFeed: false,
  },
  {
    id: 'ref-coindesk-crypto',
    title: 'Bitcoin & Ethereum Institutional Liquidity Briefings',
    titleBn: 'বিটকয়েন ও ইথেরিয়ামের প্রাতিষ্ঠানিক তারল্য বিশ্লেষণ',
    summary:
      'Read verified digital asset market coverage, ETF flow updates, and macro crypto commentary on CoinDesk.',
    summaryBn: 'ডিজিটাল সম্পদের যাচাইকৃত বাজার সংবাদ, ETF প্রবাহ এবং ক্রিপ্টো বাজারের সামষ্টিক বিশ্লেষণ।',
    category: 'crypto',
    relatedSymbol: 'BTCUSD',
    impact: 'medium',
    publishedAt: '2026-12-09T09:00:00Z',
    source: 'CoinDesk',
    url: 'https://www.coindesk.com/markets/',
    isLiveFeed: false,
  },
];

async function getMarketNews(): Promise<MarketNewsItem[]> {
  if (newsCache && newsCache.expiresAt > Date.now()) {
    return newsCache.data;
  }

  const [coindesk, cointelegraph] = await Promise.all([
    fetchRssFeed('https://www.coindesk.com/arc/outboundfeeds/rss/', 'CoinDesk RSS', 'crypto', 'BTCUSD'),
    fetchRssFeed('https://cointelegraph.com/rss', 'Cointelegraph RSS', 'crypto', 'ETHUSD'),
  ]);

  const combined = [...coindesk, ...cointelegraph, ...REFERENCE_NEWS_DESKS];
  newsCache = {data: combined, expiresAt: Date.now() + 300_000};
  return combined;
}

const ECONOMIC_CALENDAR: EconomicEventItem[] = [
  {
    id: 'cal-cpi',
    title: 'US Core CPI (m/m)',
    currency: 'USD',
    impact: 'high',
    scheduledTime: '2026-12-10T13:30:00Z',
    forecast: '0.3%',
    previous: '0.3%',
  },
  {
    id: 'cal-ecb',
    title: 'ECB Main Refinancing Rate',
    currency: 'EUR',
    impact: 'high',
    scheduledTime: '2026-12-11T13:15:00Z',
    forecast: '3.15%',
    previous: '3.40%',
  },
  {
    id: 'cal-uk-gdp',
    title: 'UK Monthly GDP (m/m)',
    currency: 'GBP',
    impact: 'medium',
    scheduledTime: '2026-12-12T07:00:00Z',
    forecast: '0.1%',
    previous: '-0.1%',
  },
  {
    id: 'cal-boj',
    title: 'BoJ Tankan Large Manufacturers Index',
    currency: 'JPY',
    impact: 'medium',
    scheduledTime: '2026-12-12T23:50:00Z',
    forecast: '12',
    previous: '13',
  },
];

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok', service: 'smart-bullion-fx', timestamp: Date.now()});
  });

  app.get('/api/market/data-status', (_req, res) => {
    res.json({
      crypto: 'Kraken primary / Coinbase backup for BTCUSD and ETHUSD; other crypto simulated',
      metalsForex: twelveDataEnabled() ? (TWELVE_DATA_PUBLIC_DISPLAY_LICENSED ? 'Twelve Data licensed public display enabled' : 'Twelve Data local/private preview only') : 'Simulated until a provider key and required license are configured',
      twelveDataConfigured: Boolean(TWELVE_DATA_API_KEY),
      publicDisplayLicensed: TWELVE_DATA_PUBLIC_DISPLAY_LICENSED,
      note: 'Never label simulated values as live market prices.',
    });
  });

  app.get('/api/market/quotes', async (req, res) => {
    try {
      const extraParam = String(req.query.extra ?? '');
      const extraSymbols = extraParam
        ? extraParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 16)
        : [];
      const quotes = await getQuotes(extraSymbols);
      const catalog = [...BASE_INSTRUMENTS, ...Object.values(EXTRA_KNOWN_INSTRUMENTS)];
      res.json({quotes, catalog, serverTime: Date.now()});
    } catch {
      res.status(500).json({error: 'Failed to load market quotes'});
    }
  });

  app.get('/api/market/candles', async (req, res) => {
    const rawSymbol = String(req.query.symbol ?? 'XAUUSD').toUpperCase();
    const rawTf = String(req.query.timeframe ?? '1h') as Timeframe;
    const limit = Math.min(500, Math.max(30, Number(req.query.limit ?? 260)));

    const validTf = rawTf in TIMEFRAME_SECONDS ? rawTf : '1h';

    try {
      const data = await getCandlesForSymbol(rawSymbol, validTf, limit);
      res.json({
        symbol: rawSymbol,
        timeframe: validTf,
        dataSource: data.dataSource,
        candles: data.candles,
        lastUpdated: Date.now(),
      });
    } catch {
      res.status(500).json({error: 'Failed to load candles'});
    }
  });

  app.get('/api/news', async (_req, res) => {
    try {
      const items = await getMarketNews();
      res.json({
        items,
        disclaimer: 'External market news links & educational briefs only. Not financial advice.',
      });
    } catch {
      res.json({
        items: REFERENCE_NEWS_DESKS,
        disclaimer: 'External market news links & educational briefs only. Not financial advice.',
      });
    }
  });

  app.get('/api/calendar', (_req, res) => {
    res.json({events: ECONOMIC_CALENDAR});
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SMART BULLION FX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();




