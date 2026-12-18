import type {
  CandlesResponse,
  EconomicEventItem,
  MarketInstrument,
  MarketNewsItem,
  MarketQuote,
  Timeframe,
} from '../types/market';

const BIQUOTE_CANDLE_INTERVALS: Partial<Record<Timeframe, string>> = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1h': '1h',
  '4h': '4h',
  '1d': '1d',
};

const BIQUOTE_SYMBOLS = new Set([
  'XAUUSD',
  'XAGUSD',
  'EURUSD',
  'GBPUSD',
  'USDJPY',
  'USDCHF',
  'AUDUSD',
  'USDCAD',
  'NZDUSD',
  'EURJPY',
  'GBPJPY',
  'EURGBP',
  'XPTUSD',
]);

const biquoteQuoteCache = new Map<
  string,
  { quote: MarketQuote; expiresAt: number }
>();

async function fetchBiquoteQuote(
  symbol: string,
  existingQuote: MarketQuote
): Promise<MarketQuote | null> {
  if (!BIQUOTE_SYMBOLS.has(symbol)) return null;

  const cached = biquoteQuoteCache.get(symbol);
  if (cached && Date.now() < cached.expiresAt) {
    return { ...existingQuote, ...cached.quote };
  }

  try {
    const res = await fetch(`https://biquote.io/api/${symbol}`);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      symbol?: string;
      bid?: number;
      ask?: number;
      mid?: number;
      high?: number;
      low?: number;
      dayDiffPercent?: number;
      timestamp?: string;
      stale?: boolean;
      quoteAgeSeconds?: number;
      marketState?: string;
    };

    const bid = Number(data.bid);
    const ask = Number(data.ask);
    const mid = Number(data.mid);
    const changePercent = Number(data.dayDiffPercent);
    const updatedAt = data.timestamp ? Date.parse(data.timestamp) : Date.now();

    if (
      (data.symbol && data.symbol !== symbol) ||
      !Number.isFinite(bid) ||
      !Number.isFinite(ask) ||
      !Number.isFinite(mid) ||
      !Number.isFinite(changePercent) ||
      bid <= 0 ||
      ask < bid ||
      mid <= 0 ||
      data.stale === true ||
      (Number.isFinite(data.quoteAgeSeconds) &&
        Number(data.quoteAgeSeconds) > 120)
    ) {
      return null;
    }

    const previousPrice = mid / (1 + changePercent / 100);

    const quote: MarketQuote = {
      ...existingQuote,
      price: mid,
      bid,
      ask,
      change24h: mid - previousPrice,
      changePercent24h: changePercent,
      high24h: Number.isFinite(data.high)
        ? Number(data.high)
        : existingQuote.high24h,
      low24h: Number.isFinite(data.low)
        ? Number(data.low)
        : existingQuote.low24h,
      volume24h: null,
      marketStatus: data.marketState === 'open' ? 'open' : 'closed',
      dataSource: 'indicative',
      updatedAt: Number.isFinite(updatedAt) ? updatedAt : Date.now(),
    };

    biquoteQuoteCache.set(symbol, {
      quote,
      expiresAt: Date.now() + 30_000,
    });

    return quote;
  } catch {
    return null;
  }
}

export async function fetchMarketQuotes(extraSymbols: string[] = []): Promise<{
  quotes: MarketQuote[];
  catalog: MarketInstrument[];
}> {
  const params = new URLSearchParams();

  if (extraSymbols.length > 0) {
    params.set('extra', extraSymbols.join(','));
  }

  const qs = params.toString();
  const res = await fetch(`/api/market/quotes${qs ? `?${qs}` : ''}`);

  if (!res.ok) {
    throw new Error('Failed to fetch market quotes');
  }

  const result = (await res.json()) as {
    quotes: MarketQuote[];
    catalog: MarketInstrument[];
  };

  const updatedQuotes = await Promise.all(
    result.quotes.map(async (quote) => {
      const indicativeQuote = await fetchBiquoteQuote(
        quote.symbol,
        quote
      );

      return indicativeQuote ?? quote;
    })
  );

  return {
    ...result,
    quotes: updatedQuotes,
  };
}

export async function fetchMarketCandles(
  symbol: string,
  timeframe: Timeframe,
  limit = 260
): Promise<CandlesResponse> {
  const interval = BIQUOTE_CANDLE_INTERVALS[timeframe];

  if (BIQUOTE_SYMBOLS.has(symbol) && interval) {
    try {
      const safeLimit = Math.max(30, Math.min(500, limit));
      const res = await fetch(
        `https://biquote.io/api/${symbol}/ohlc?interval=${interval}&limit=${safeLimit}`
      );

      if (res.ok) {
        const data = (await res.json()) as {
          symbol?: string;
          interval?: string;
          bars?: Array<{
            openTime: string;
            open: number;
            high: number;
            low: number;
            close: number;
            volume?: number;
            tickVolume?: number;
          }>;
        };

        if (
          (!data.symbol || data.symbol === symbol) &&
          Array.isArray(data.bars) &&
          data.bars.length > 0
        ) {
          const candles = data.bars
            .map((bar) => ({
              time: Math.floor(Date.parse(bar.openTime) / 1000),
              open: Number(bar.open),
              high: Number(bar.high),
              low: Number(bar.low),
              close: Number(bar.close),
              volume: Number(bar.tickVolume ?? bar.volume ?? 0),
            }))
            .filter(
              (bar) =>
                Number.isFinite(bar.time) &&
                Number.isFinite(bar.open) &&
                Number.isFinite(bar.high) &&
                Number.isFinite(bar.low) &&
                Number.isFinite(bar.close) &&
                Number.isFinite(bar.volume) &&
                bar.open > 0 &&
                bar.high > 0 &&
                bar.low > 0 &&
                bar.close > 0
            )
            .sort((a, b) => a.time - b.time)
            .slice(-safeLimit);

          if (candles.length > 0) {
            return {
              symbol,
              timeframe,
              dataSource: 'indicative',
              candles,
              lastUpdated: Date.now(),
            };
          }
        }
      }
    } catch {
      // Fall back to the existing market-data endpoint.
    }
  }

  const params = new URLSearchParams({
    symbol,
    timeframe,
    limit: String(limit),
  });

  const res = await fetch(`/api/market/candles?${params.toString()}`);

  if (!res.ok) {
    throw new Error('Failed to fetch chart candles');
  }

  return (await res.json()) as CandlesResponse;
}

export async function fetchMarketNews(): Promise<{
  items: MarketNewsItem[];
  disclaimer: string;
}> {
  const res = await fetch('/api/news');

  if (!res.ok) {
    throw new Error('Failed to fetch financial news');
  }

  return (await res.json()) as {
    items: MarketNewsItem[];
    disclaimer: string;
  };
}

export async function fetchEconomicCalendar(): Promise<EconomicEventItem[]> {
  const res = await fetch('/api/calendar');

  if (!res.ok) {
    throw new Error('Failed to fetch economic calendar');
  }

  const data = (await res.json()) as {
    events: EconomicEventItem[];
  };

  return data.events;
}
