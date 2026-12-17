import type {CandlePoint, Timeframe} from '../types/market';

export interface LinePoint {
  time: number;
  value: number;
}

export interface StructureMarker {
  time: number;
  position: 'aboveBar' | 'belowBar';
  color: string;
  shape: 'arrowUp' | 'arrowDown' | 'circle';
  text: string;
}

export interface FairValueGap {
  id: string;
  type: 'bullish' | 'bearish';
  startTime: number;
  endTime: number;
  top: number;
  bottom: number;
}

export interface OrderBlockZone {
  id: string;
  type: 'bullish' | 'bearish';
  startTime: number;
  top: number;
  bottom: number;
}

export interface LiquidityLevel {
  id: string;
  type: 'EQH' | 'EQL';
  price: number;
  startTime: number;
}

export interface SessionSpan {
  name: 'Asian' | 'London' | 'New York';
  startTime: number;
  endTime: number;
  color: string;
}

export function calculateHeikinAshi(candles: CandlePoint[]): CandlePoint[] {
  if (candles.length === 0) return [];
  const result: CandlePoint[] = [];

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const haClose = (c.open + c.high + c.low + c.close) / 4;
    const haOpen =
      i === 0
        ? (c.open + c.close) / 2
        : (result[i - 1].open + result[i - 1].close) / 2;
    const haHigh = Math.max(c.high, haOpen, haClose);
    const haLow = Math.min(c.low, haOpen, haClose);

    result.push({
      time: c.time,
      open: haOpen,
      high: haHigh,
      low: haLow,
      close: haClose,
      volume: c.volume,
    });
  }
  return result;
}

export function calculateEMA(candles: CandlePoint[], period: number): LinePoint[] {
  if (candles.length < period) return [];
  const k = 2 / (period + 1);
  const result: LinePoint[] = [];

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].close;
  }
  let ema = sum / period;
  result.push({time: candles[period - 1].time, value: ema});

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
    result.push({time: candles[i].time, value: ema});
  }
  return result;
}

export function calculateSMA(candles: CandlePoint[], period: number): LinePoint[] {
  if (candles.length < period) return [];
  const result: LinePoint[] = [];
  let windowSum = 0;
  for (let i = 0; i < candles.length; i++) {
    windowSum += candles[i].close;
    if (i >= period) {
      windowSum -= candles[i - period].close;
    }
    if (i >= period - 1) {
      result.push({time: candles[i].time, value: windowSum / period});
    }
  }
  return result;
}

export function calculateBollingerBands(
  candles: CandlePoint[],
  period = 20,
  mult = 2
): {upper: LinePoint[]; middle: LinePoint[]; lower: LinePoint[]} {
  if (candles.length < period) return {upper: [], middle: [], lower: []};
  const upper: LinePoint[] = [];
  const middle: LinePoint[] = [];
  const lower: LinePoint[] = [];

  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += candles[j].close;
    }
    const mean = sum / period;
    let sqSum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const diff = candles[j].close - mean;
      sqSum += diff * diff;
    }
    const std = Math.sqrt(sqSum / period);
    const t = candles[i].time;
    middle.push({time: t, value: mean});
    upper.push({time: t, value: mean + mult * std});
    lower.push({time: t, value: mean - mult * std});
  }

  return {upper, middle, lower};
}

export function calculateRSI(candles: CandlePoint[], period = 14): LinePoint[] {
  if (candles.length <= period) return [];
  const result: LinePoint[] = [];
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  const firstRsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  result.push({time: candles[period].time, value: Number(firstRsi.toFixed(2))});

  for (let i = period + 1; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    result.push({time: candles[i].time, value: Number(rsi.toFixed(2))});
  }

  return result;
}

export function detectSmcStructure(candles: CandlePoint[]): StructureMarker[] {
  if (candles.length < 15) return [];
  const markers: StructureMarker[] = [];
  const lookback = 4;

  let lastSwingHigh: number | null = null;
  let lastSwingLow: number | null = null;
  let trend: 'bullish' | 'bearish' | null = null;

  for (let i = lookback; i < candles.length - lookback; i++) {
    const c = candles[i];
    let isSwingHigh = true;
    let isSwingLow = true;

    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j === i) continue;
      if (candles[j].high >= c.high) isSwingHigh = false;
      if (candles[j].low <= c.low) isSwingLow = false;
    }

    if (isSwingHigh) {
      if (lastSwingHigh !== null && c.high > lastSwingHigh) {
        const label = trend === 'bearish' ? 'CHoCH' : 'BOS';
        trend = 'bullish';
        markers.push({
          time: c.time,
          position: 'aboveBar',
          color: '#16a34a',
          shape: 'arrowUp',
          text: label,
        });
      }
      lastSwingHigh = c.high;
    }

    if (isSwingLow) {
      if (lastSwingLow !== null && c.low < lastSwingLow) {
        const label = trend === 'bullish' ? 'CHoCH' : 'BOS';
        trend = 'bearish';
        markers.push({
          time: c.time,
          position: 'belowBar',
          color: '#dc2626',
          shape: 'arrowDown',
          text: label,
        });
      }
      lastSwingLow = c.low;
    }
  }

  return markers.slice(-14);
}

export function detectFairValueGaps(candles: CandlePoint[]): FairValueGap[] {
  if (candles.length < 5) return [];
  const gaps: FairValueGap[] = [];
  const lastTime = candles[candles.length - 1].time;

  for (let i = 2; i < candles.length; i++) {
    const c1 = candles[i - 2];
    const c2 = candles[i - 1];
    const c3 = candles[i];

    if (c1.high < c3.low && c2.close > c2.open) {
      gaps.push({
        id: `fvg-bull-${c2.time}`,
        type: 'bullish',
        startTime: c2.time,
        endTime: lastTime,
        top: c3.low,
        bottom: c1.high,
      });
    }

    if (c1.low > c3.high && c2.close < c2.open) {
      gaps.push({
        id: `fvg-bear-${c2.time}`,
        type: 'bearish',
        startTime: c2.time,
        endTime: lastTime,
        top: c1.low,
        bottom: c3.high,
      });
    }
  }

  return gaps.slice(-6);
}

export function detectOrderBlocks(candles: CandlePoint[]): OrderBlockZone[] {
  if (candles.length < 10) return [];
  const blocks: OrderBlockZone[] = [];

  for (let i = 1; i < candles.length - 2; i++) {
    const prev = candles[i];
    const next1 = candles[i + 1];
    const next2 = candles[i + 2];

    const prevBody = Math.abs(prev.close - prev.open);
    const impulseUp = next1.close > next1.open && next2.close > next1.close && next1.close - prev.high > prevBody * 0.8;
    if (prev.close < prev.open && impulseUp) {
      blocks.push({
        id: `ob-bull-${prev.time}`,
        type: 'bullish',
        startTime: prev.time,
        top: Math.max(prev.open, prev.close),
        bottom: prev.low,
      });
    }

    const impulseDown = next1.close < next1.open && next2.close < next1.close && prev.low - next1.close > prevBody * 0.8;
    if (prev.close > prev.open && impulseDown) {
      blocks.push({
        id: `ob-bear-${prev.time}`,
        type: 'bearish',
        startTime: prev.time,
        top: prev.high,
        bottom: Math.min(prev.open, prev.close),
      });
    }
  }

  return blocks.slice(-4);
}

export function detectLiquidityLevels(candles: CandlePoint[]): LiquidityLevel[] {
  if (candles.length < 20) return [];
  const levels: LiquidityLevel[] = [];
  const lookback = 5;
  const swingHighs: Array<{time: number; price: number}> = [];
  const swingLows: Array<{time: number; price: number}> = [];

  for (let i = lookback; i < candles.length - lookback; i++) {
    const c = candles[i];
    let isHigh = true;
    let isLow = true;
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j === i) continue;
      if (candles[j].high >= c.high) isHigh = false;
      if (candles[j].low <= c.low) isLow = false;
    }
    if (isHigh) swingHighs.push({time: c.time, price: c.high});
    if (isLow) swingLows.push({time: c.time, price: c.low});
  }

  for (let i = 1; i < swingHighs.length; i++) {
    const a = swingHighs[i - 1];
    const b = swingHighs[i];
    if (Math.abs(a.price - b.price) / a.price < 0.0025) {
      levels.push({
        id: `eqh-${a.time}`,
        type: 'EQH',
        price: (a.price + b.price) / 2,
        startTime: a.time,
      });
    }
  }

  for (let i = 1; i < swingLows.length; i++) {
    const a = swingLows[i - 1];
    const b = swingLows[i];
    if (Math.abs(a.price - b.price) / a.price < 0.0025) {
      levels.push({
        id: `eql-${a.time}`,
        type: 'EQL',
        price: (a.price + b.price) / 2,
        startTime: a.time,
      });
    }
  }

  return levels.slice(-4);
}

export function computeMidnightOpen(candles: CandlePoint[]): number | null {
  if (candles.length === 0) return null;
  const latestDay = Math.floor(candles[candles.length - 1].time / 86400) * 86400;
  const midnightCandle = candles.find((c) => c.time >= latestDay);
  return midnightCandle ? midnightCandle.open : null;
}

export function isHigherTimeframe(timeframe: Timeframe): boolean {
  return (
    timeframe === '1d' ||
    timeframe === '3d' ||
    timeframe === '1w' ||
    timeframe === '1M'
  );
}

/**
 * Computes ICT Trading Session spans (Asian, London, New York).
 * Automatically returns [] on D1, 3D, W1, 1M timeframes to avoid stripe clutter.
 */
export function computeTradingSessions(
  candles: CandlePoint[],
  timeframe: Timeframe
): SessionSpan[] {
  if (isHigherTimeframe(timeframe) || candles.length === 0) {
    return [];
  }

  const firstTime = candles[0].time;
  const lastTime = candles[candles.length - 1].time;
  const startDay = Math.floor(firstTime / 86400) * 86400;
  const endDay = Math.floor(lastTime / 86400) * 86400;
  const maxStartDay = Math.max(startDay, endDay - 9 * 86400);

  const sessions: SessionSpan[] = [];
  for (let day = maxStartDay; day <= endDay; day += 86400) {
    sessions.push({
      name: 'Asian',
      startTime: day,
      endTime: day + 7 * 3600,
      color: 'rgba(56, 189, 248, 0.06)',
    });
    sessions.push({
      name: 'London',
      startTime: day + 7 * 3600,
      endTime: day + 13 * 3600,
      color: 'rgba(212, 175, 55, 0.08)',
    });
    sessions.push({
      name: 'New York',
      startTime: day + 13 * 3600,
      endTime: day + 20 * 3600,
      color: 'rgba(22, 163, 74, 0.06)',
    });
  }

  return sessions;
}

export function computeKillzones(
  candles: CandlePoint[],
  timeframe: Timeframe
): SessionSpan[] {
  if (isHigherTimeframe(timeframe) || candles.length === 0) {
    return [];
  }

  const firstTime = candles[0].time;
  const lastTime = candles[candles.length - 1].time;
  const startDay = Math.floor(firstTime / 86400) * 86400;
  const endDay = Math.floor(lastTime / 86400) * 86400;
  const maxStartDay = Math.max(startDay, endDay - 6 * 86400);

  const zones: SessionSpan[] = [];
  for (let day = maxStartDay; day <= endDay; day += 86400) {
    zones.push({
      name: 'London',
      startTime: day + 7 * 3600,
      endTime: day + 10 * 3600,
      color: 'rgba(243, 198, 79, 0.14)',
    });
    zones.push({
      name: 'New York',
      startTime: day + 13 * 3600,
      endTime: day + 16 * 3600,
      color: 'rgba(168, 85, 247, 0.12)',
    });
  }

  return zones;
}
