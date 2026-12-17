import type {IChartApi} from 'lightweight-charts';
import type {CandlePoint, IndicatorSettings} from '../../types/market';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateSMA,
} from '../../indicators/calculations';

export function computePriceBounds(
  candles: CandlePoint[],
  fromIdx: number,
  toIdx: number,
  indicators: IndicatorSettings
): {min: number; max: number} | null {
  if (candles.length === 0) return null;
  const start = Math.max(0, Math.floor(fromIdx));
  const end = Math.min(candles.length - 1, Math.ceil(toIdx));
  if (start > end) return null;

  let min = Infinity;
  let max = -Infinity;
  for (let i = start; i <= end; i++) {
    if (candles[i].low < min) min = candles[i].low;
    if (candles[i].high > max) max = candles[i].high;
  }

  const startTime = candles[start].time;
  const endTime = candles[end].time;

  const expandWithSeries = (pts: Array<{time: number; value: number}>) => {
    for (const p of pts) {
      if (p.time >= startTime && p.time <= endTime) {
        if (p.value < min) min = p.value;
        if (p.value > max) max = p.value;
      }
    }
  };

  if (indicators.ema20) expandWithSeries(calculateEMA(candles, 20));
  if (indicators.ema50) expandWithSeries(calculateEMA(candles, 50));
  if (indicators.sma200) expandWithSeries(calculateSMA(candles, 200));
  if (indicators.bollinger) {
    const bb = calculateBollingerBands(candles, 20, 2);
    expandWithSeries(bb.upper);
    expandWithSeries(bb.lower);
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
  if (min === max) {
    const pad = Math.max(Math.abs(min) * 0.005, 0.01);
    return {min: min - pad, max: max + pad};
  }
  return {min, max};
}

export function zoomHorizontal(
  chart: IChartApi,
  factor: number,
  anchorRatio = 0.75
) {
  const ts = chart.timeScale();
  const range = ts.getVisibleLogicalRange();
  if (!range) return;
  const clampedAnchor = Math.max(0.05, Math.min(0.95, anchorRatio));
  const span = range.to - range.from;
  const nextSpan = Math.max(8, Math.min(800, span * factor));
  const center = range.from + span * clampedAnchor;
  const nextFrom = center - nextSpan * clampedAnchor;
  const nextTo = center + nextSpan * (1 - clampedAnchor);
  ts.setVisibleLogicalRange({from: nextFrom, to: nextTo});
}

export function getCurrentPriceRange(
  chart: IChartApi,
  candles: CandlePoint[],
  indicators: IndicatorSettings
): {from: number; to: number} | null {
  const priceScale = chart.priceScale('right');
  const current = priceScale.getVisibleRange();
  if (current) return {from: current.from, to: current.to};
  const lr = chart.timeScale().getVisibleLogicalRange();
  const bounds = computePriceBounds(
    candles,
    lr ? lr.from : 0,
    lr ? lr.to : candles.length - 1,
    indicators
  );
  if (!bounds) return null;
  const pad = (bounds.max - bounds.min) * 0.1;
  return {from: bounds.min - pad, to: bounds.max + pad};
}

export function zoomVertical(
  chart: IChartApi,
  candles: CandlePoint[],
  indicators: IndicatorSettings,
  factor: number,
  onDisableAutoScale: () => void
) {
  const priceScale = chart.priceScale('right');
  const current = getCurrentPriceRange(chart, candles, indicators);
  if (!current) return;
  const mid = (current.from + current.to) / 2;
  const half = Math.max(1e-6, ((current.to - current.from) / 2) * factor);
  priceScale.setAutoScale(false);
  onDisableAutoScale();
  priceScale.setVisibleRange({from: mid - half, to: mid + half});
}

export function centerCurrentPrice(
  chart: IChartApi,
  candles: CandlePoint[],
  indicators: IndicatorSettings,
  onDisableAutoScale: () => void
) {
  if (candles.length === 0) return;
  const latest = candles[candles.length - 1].close;
  const priceScale = chart.priceScale('right');
  const current = priceScale.getVisibleRange();
  let half = 0;

  if (current) {
    half = Math.max(1e-6, (current.to - current.from) / 2);
  } else {
    const lr = chart.timeScale().getVisibleLogicalRange();
    const bounds = computePriceBounds(
      candles,
      lr ? lr.from : Math.max(0, candles.length - 120),
      lr ? lr.to : candles.length - 1,
      indicators
    );
    half = bounds ? Math.max(1e-6, (bounds.max - bounds.min) * 0.6) : latest * 0.01;
  }

  priceScale.setAutoScale(false);
  onDisableAutoScale();
  priceScale.setVisibleRange({from: latest - half, to: latest + half});
}

export function fitAllChartData(
  chart: IChartApi,
  candles: CandlePoint[],
  indicators: IndicatorSettings,
  onEnableAutoScale?: () => void
) {
  if (candles.length === 0) return;
  const ts = chart.timeScale();
  const ps = chart.priceScale('right');

  ts.applyOptions({rightOffset: 6});
  ts.setVisibleLogicalRange({
    from: -2,
    to: candles.length + 5,
  });

  const bounds = computePriceBounds(candles, 0, candles.length - 1, indicators);
  if (bounds) {
    const span = bounds.max - bounds.min;
    const pad = span * 0.08;
    ps.setVisibleRange({
      from: bounds.min - pad,
      to: bounds.max + pad,
    });
  }
  ps.setAutoScale(true);
  ps.applyOptions({autoScale: true});
  onEnableAutoScale?.();
}

export function fitVisibleChartData(
  chart: IChartApi,
  candles: CandlePoint[],
  indicators: IndicatorSettings,
  onEnableAutoScale?: () => void
) {
  if (candles.length === 0) return;
  const lr = chart.timeScale().getVisibleLogicalRange();
  const ps = chart.priceScale('right');
  const bounds = computePriceBounds(
    candles,
    lr ? lr.from : 0,
    lr ? lr.to : candles.length - 1,
    indicators
  );
  if (bounds) {
    const span = bounds.max - bounds.min;
    const pad = span * 0.08;
    ps.setVisibleRange({
      from: bounds.min - pad,
      to: bounds.max + pad,
    });
  }
  ps.setAutoScale(true);
  ps.applyOptions({autoScale: true});
  onEnableAutoScale?.();
}

export function applyDefaultViewport(
  chart: IChartApi,
  candlesLength: number,
  onEnableAutoScale?: () => void
) {
  const ts = chart.timeScale();
  const ps = chart.priceScale('right');
  ts.applyOptions({
    barSpacing: 8,
    rightOffset: 8,
  });
  if (candlesLength > 0) {
    const visibleBars = Math.min(candlesLength, 110);
    ts.setVisibleLogicalRange({
      from: Math.max(-2, candlesLength - visibleBars),
      to: candlesLength + 6,
    });
  }
  ps.setAutoScale(true);
  ps.applyOptions({autoScale: true});
  onEnableAutoScale?.();
}
