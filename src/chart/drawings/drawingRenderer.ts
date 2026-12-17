import type {IChartApi, ISeriesApi, SeriesType, Time} from 'lightweight-charts';
import {computeEstimatedPnL, computePositionStats} from '../../features/demo/demoMath';
import type {
  CandlePoint,
  ChartDrawing,
  DrawingLineStyle,
  DrawingStyleConfig,
  FibLevelConfig,
  GannAngleConfig,
  TrendlinePoint,
  VectorDrawing,
  VectorDrawingType,
} from '../../types/market';
import {
  DEFAULT_FIB_EXTENSION_LEVELS,
  DEFAULT_FIB_LEVELS,
  DEFAULT_GANN_ANGLES,
  isVectorDrawing,
} from './toolRegistry';

export interface CoordMapper {
  timeToX: (time: number) => number | null;
  xToTime: (x: number) => number | null;
  priceToY: (price: number) => number | null;
  yToPrice: (y: number) => number | null;
  stepSec: number;
  plotWidth: number;
  plotHeight: number;
}

const imageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();

export function createCoordMapper(
  chart: IChartApi,
  series: ISeriesApi<SeriesType>,
  candles: CandlePoint[],
  plotWidth: number,
  plotHeight: number
): CoordMapper {
  const timeScale = chart.timeScale();
  const n = candles.length;

  // Estimate step size robustly using median of last few candle intervals
  let stepSec = 3600;
  if (n > 2) {
    const diffs: number[] = [];
    for (let i = Math.max(1, n - 12); i < n; i++) {
      const d = candles[i].time - candles[i - 1].time;
      if (d > 0) diffs.push(d);
    }
    if (diffs.length > 0) {
      diffs.sort((a, b) => a - b);
      stepSec = diffs[Math.floor(diffs.length / 2)];
    }
  } else if (n === 2) {
    stepSec = Math.max(1, candles[1].time - candles[0].time);
  }

  const firstTime = n > 0 ? candles[0].time : 0;
  const lastTime = n > 0 ? candles[n - 1].time : 0;

  const findBracketIndex = (t: number): number => {
    let lo = 0;
    let hi = n - 2;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (candles[mid].time <= t && t <= candles[mid + 1].time) return mid;
      if (candles[mid].time < t) lo = mid + 1;
      else hi = mid - 1;
    }
    return Math.max(0, Math.min(n - 2, lo));
  };

  const timeToX = (t: number): number | null => {
    const exact = timeScale.timeToCoordinate(t as Time);
    if (exact !== null) return exact;
    if (n === 0) return null;

    if (t <= firstTime) {
      const logical = (t - firstTime) / stepSec;
      return timeScale.logicalToCoordinate(logical as never);
    }
    if (t >= lastTime) {
      const logical = n - 1 + (t - lastTime) / stepSec;
      return timeScale.logicalToCoordinate(logical as never);
    }
    if (n >= 2) {
      const idx = findBracketIndex(t);
      const t0 = candles[idx].time;
      const t1 = candles[idx + 1].time;
      const frac = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      const logical = idx + frac;
      return timeScale.logicalToCoordinate(logical as never);
    }
    return timeScale.logicalToCoordinate(0 as never);
  };

  const xToTime = (x: number): number | null => {
    const direct = timeScale.coordinateToTime(x);
    if (direct !== null) return Number(direct);
    if (n === 0) return null;

    const logical = timeScale.coordinateToLogical(x);
    if (logical !== null) {
      const l = Number(logical);
      if (l <= 0) {
        return Math.round(firstTime + l * stepSec);
      }
      if (l >= n - 1) {
        return Math.round(lastTime + (l - (n - 1)) * stepSec);
      }
      const lo = Math.floor(l);
      const hi = Math.min(n - 1, lo + 1);
      const frac = l - lo;
      return Math.round(candles[lo].time + frac * (candles[hi].time - candles[lo].time));
    }
    return lastTime;
  };

  const priceToY = (price: number): number | null => {
    return series.priceToCoordinate(price);
  };

  const yToPrice = (y: number): number | null => {
    return series.coordinateToPrice(y);
  };

  return {timeToX, xToTime, priceToY, yToPrice, stepSec, plotWidth, plotHeight};
}

function applyDash(ctx: CanvasRenderingContext2D, style: DrawingLineStyle = 'solid') {
  if (style === 'dashed') ctx.setLineDash([6, 4]);
  else if (style === 'dotted') ctx.setLineDash([2, 3]);
  else ctx.setLineDash([]);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(243, 198, 79, ${alpha})`;
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  bg = 'rgba(7, 13, 28, 0.92)'
) {
  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  const w = ctx.measureText(text).width + 10;
  const h = 16;
  ctx.fillStyle = bg;
  ctx.strokeStyle = hexToRgba(color, 0.55);
  ctx.lineWidth = 1;
  ctx.fillRect(x, y - h + 3, w, h);
  ctx.strokeRect(x, y - h + 3, w, h);
  ctx.fillStyle = color;
  ctx.fillText(text, x + 5, y);
  ctx.restore();
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string,
  size = 11
) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - size * Math.cos(angle - Math.PI / 6), toY - size * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - size * Math.cos(angle + Math.PI / 6), toY - size * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function extendRayPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  plotWidth: number,
  plotHeight: number,
  extendLeft: boolean,
  extendRight: boolean
): {ax: number; ay: number; bx: number; by: number} {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
    return {ax: x1, ay: y1, bx: x2, by: y2};
  }
  const scale = Math.max(plotWidth, plotHeight) * 4;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  return {
    ax: extendLeft ? x1 - ux * scale : x1,
    ay: extendLeft ? y1 - uy * scale : y1,
    bx: extendRight ? x2 + ux * scale : x2,
    by: extendRight ? y2 + uy * scale : y2,
  };
}

function formatDuration(sec: number): string {
  const abs = Math.abs(sec);
  if (abs < 3600) return `${Math.round(abs / 60)}m`;
  if (abs < 86400) return `${(abs / 3600).toFixed(1)}h`;
  return `${(abs / 86400).toFixed(1)}d`;
}

function drawHandles(
  ctx: CanvasRenderingContext2D,
  coords: Array<{x: number; y: number}>,
  color: string,
  locked?: boolean
) {
  ctx.save();
  ctx.setLineDash([]);
  for (const pt of coords) {
    ctx.fillStyle = locked ? '#64748b' : '#040711';
    ctx.strokeStyle = locked ? '#cbd5e1' : color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function renderPitchforkGeometry(
  ctx: CanvasRenderingContext2D,
  variant: 'standard' | 'schiff' | 'modified_schiff' | 'inside',
  pts: Array<{x: number; y: number}>,
  mapper: CoordMapper,
  color: string,
  bgColor: string,
  fillAlpha: number,
  lw: number,
  lineStyle: DrawingLineStyle
) {
  if (pts.length < 3) return;
  const [p0, p1, p2] = pts;
  const mid12 = {x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2};

  let medianOrigin = {x: p0.x, y: p0.y};
  if (variant === 'schiff') {
    medianOrigin = {x: p0.x, y: (p0.y + p1.y) / 2};
  } else if (variant === 'modified_schiff') {
    medianOrigin = {x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2};
  } else if (variant === 'inside') {
    medianOrigin = {x: (p0.x + mid12.x) / 2, y: (p0.y + mid12.y) / 2};
  }

  const medianTarget =
    variant === 'inside'
      ? {x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2}
      : mid12;

  const med = extendRayPoints(
    medianOrigin.x,
    medianOrigin.y,
    medianTarget.x,
    medianTarget.y,
    mapper.plotWidth,
    mapper.plotHeight,
    false,
    true
  );

  const dxSlope = medianTarget.x - medianOrigin.x;
  const dySlope = medianTarget.y - medianOrigin.y;
  const upper = extendRayPoints(
    p1.x,
    p1.y,
    p1.x + dxSlope,
    p1.y + dySlope,
    mapper.plotWidth,
    mapper.plotHeight,
    false,
    true
  );
  const lower = extendRayPoints(
    p2.x,
    p2.y,
    p2.x + dxSlope,
    p2.y + dySlope,
    mapper.plotWidth,
    mapper.plotHeight,
    false,
    true
  );

  // Shaded channel fill
  ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
  ctx.beginPath();
  ctx.moveTo(upper.ax, upper.ay);
  ctx.lineTo(upper.bx, upper.by);
  ctx.lineTo(lower.bx, lower.by);
  ctx.lineTo(lower.ax, lower.ay);
  ctx.closePath();
  ctx.fill();

  // Handle lines p0-p1-p2
  ctx.save();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = hexToRgba(color, 0.75);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.restore();

  // Upper, Lower, and Median tines
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  applyDash(ctx, lineStyle);
  ctx.beginPath();
  ctx.moveTo(upper.ax, upper.ay);
  ctx.lineTo(upper.bx, upper.by);
  ctx.moveTo(lower.ax, lower.ay);
  ctx.lineTo(lower.bx, lower.by);
  ctx.stroke();

  ctx.save();
  ctx.lineWidth = lw + 0.6;
  ctx.beginPath();
  ctx.moveTo(med.ax, med.ay);
  ctx.lineTo(med.bx, med.by);
  ctx.stroke();
  ctx.restore();
}

export function getDrawingPixelAnchors(
  drawing: ChartDrawing,
  mapper: CoordMapper
): Array<{x: number; y: number}> {
  if (drawing.type === 'hline') {
    const y = mapper.priceToY(drawing.price);
    if (y === null) return [];
    return [{x: Math.max(48, mapper.plotWidth * 0.5), y}];
  }
  if (drawing.type === 'trendline') {
    const x1 = mapper.timeToX(drawing.p1.time);
    const y1 = mapper.priceToY(drawing.p1.price);
    const x2 = mapper.timeToX(drawing.p2.time);
    const y2 = mapper.priceToY(drawing.p2.price);
    if (x1 === null || y1 === null || x2 === null || y2 === null) return [];
    return [
      {x: x1, y: y1},
      {x: x2, y: y2},
    ];
  }
  if (drawing.type === 'buy_analysis' || drawing.type === 'sell_analysis') {
    const x1 = mapper.timeToX(drawing.entryTime);
    const x2 = mapper.timeToX(drawing.endTime);
    const yEntry = mapper.priceToY(drawing.entryPrice);
    const ySL = mapper.priceToY(drawing.stopLoss);
    const yTP = mapper.priceToY(drawing.takeProfit);
    if (yEntry === null || ySL === null || yTP === null) return [];
    const left = x1 ?? Math.max(40, mapper.plotWidth - 220);
    const right = x2 !== null ? Math.max(left + 84, x2) : left + 160;
    return [
      {x: left, y: yEntry}, // 0: Entry level (left circle)
      {x: left, y: yTP}, // 1: TP level (left square)
      {x: left, y: ySL}, // 2: SL level (left square)
      {x: right, y: yTP}, // 3: Resize corner (endTime + TP)
      {x: right, y: ySL}, // 4: Resize corner (endTime + SL)
      {x: left, y: yEntry}, // 5: Left edge reference
      {x: right, y: yEntry}, // 6: Right edge horizontal resize (right square)
    ];
  }
  if (isVectorDrawing(drawing)) {
    const out: Array<{x: number; y: number}> = [];
    for (const pt of drawing.points) {
      const x = mapper.timeToX(pt.time);
      const y = mapper.priceToY(pt.price);
      if (x !== null && y !== null) out.push({x, y});
    }
    return out;
  }
  return [];
}

export function renderSingleDrawing(
  ctx: CanvasRenderingContext2D,
  drawing: ChartDrawing,
  mapper: CoordMapper,
  candles: CandlePoint[],
  decimals: number,
  isSelected: boolean,
  onAsyncAssetReady?: () => void
) {
  if (drawing.hidden) return;
  ctx.save();

  // 1. Horizontal Line
  if (drawing.type === 'hline') {
    const y = mapper.priceToY(drawing.price);
    if (y === null) {
      ctx.restore();
      return;
    }
    ctx.strokeStyle = drawing.color;
    ctx.lineWidth = drawing.lineWidth ?? 1.5;
    applyDash(ctx, drawing.lineStyle ?? 'dashed');
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(mapper.plotWidth, y);
    ctx.stroke();
    ctx.setLineDash([]);
    drawBadge(
      ctx,
      `${drawing.label ? drawing.label + ' · ' : ''}${drawing.price.toFixed(decimals)}`,
      8,
      y - 5,
      drawing.color
    );
    if (isSelected) {
      drawHandles(ctx, [{x: mapper.plotWidth * 0.5, y}], drawing.color, drawing.locked);
    }
    ctx.restore();
    return;
  }

  // 2. Trendline
  if (drawing.type === 'trendline') {
    const x1 = mapper.timeToX(drawing.p1.time);
    const y1 = mapper.priceToY(drawing.p1.price);
    const x2 = mapper.timeToX(drawing.p2.time);
    const y2 = mapper.priceToY(drawing.p2.price);
    if (x1 === null || y1 === null || x2 === null || y2 === null) {
      ctx.restore();
      return;
    }
    const {ax, ay, bx, by} = extendRayPoints(
      x1,
      y1,
      x2,
      y2,
      mapper.plotWidth,
      mapper.plotHeight,
      Boolean(drawing.extendLeft),
      Boolean(drawing.extendRight)
    );
    ctx.strokeStyle = drawing.color;
    ctx.lineWidth = drawing.lineWidth ?? 1.75;
    applyDash(ctx, drawing.lineStyle ?? 'solid');
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    drawHandles(
      ctx,
      [
        {x: x1, y: y1},
        {x: x2, y: y2},
      ],
      drawing.color,
      drawing.locked
    );
    ctx.restore();
    return;
  }

  // 3. Long / Short Position Sizing Tool (TradingView Style: Target / Open PnL / Qty / R:R / Stop)
  if (drawing.type === 'buy_analysis' || drawing.type === 'sell_analysis') {
    const xStart = mapper.timeToX(drawing.entryTime);
    const xEnd = mapper.timeToX(drawing.endTime);
    const yEntry = mapper.priceToY(drawing.entryPrice);
    const ySL = mapper.priceToY(drawing.stopLoss);
    const yTP = mapper.priceToY(drawing.takeProfit);
    if (yEntry === null || ySL === null || yTP === null) {
      ctx.restore();
      return;
    }

    const left = xStart ?? Math.max(40, mapper.plotWidth - 240);
    const right = xEnd !== null ? Math.max(left + 110, xEnd) : Math.min(mapper.plotWidth - 12, left + 200);
    const boxW = Math.max(110, right - left);
    const midX = left + boxW / 2;

    const entryColor = drawing.entryColor ?? '#94a3b8';
    const slColor = drawing.slColor ?? '#f23645';
    const tpColor = drawing.tpColor ?? '#089981';
    const zoneAlpha = drawing.fillOpacity ?? 0.24;
    const lw = drawing.lineWidth ?? 1.5;

    const lotSize = drawing.lotSize ?? 0.1;
    const stats = computePositionStats(
      drawing.symbol,
      drawing.direction,
      drawing.entryPrice,
      drawing.stopLoss,
      drawing.takeProfit,
      lotSize
    );
    const liveClose = candles.length > 0 ? candles[candles.length - 1].close : drawing.entryPrice;
    const openPnL = computeEstimatedPnL(
      drawing.symbol,
      drawing.direction,
      drawing.entryPrice,
      liveClose,
      lotSize
    );

    // Profit zone (Teal/Green)
    const tpTop = Math.min(yEntry, yTP);
    const tpHeight = Math.max(4, Math.abs(yTP - yEntry));
    ctx.fillStyle = hexToRgba(tpColor, zoneAlpha);
    ctx.fillRect(left, tpTop, boxW, tpHeight);

    // Risk zone (Red)
    const slTop = Math.min(yEntry, ySL);
    const slHeight = Math.max(4, Math.abs(ySL - yEntry));
    ctx.fillStyle = hexToRgba(slColor, zoneAlpha);
    ctx.fillRect(left, slTop, boxW, slHeight);

    // Horizontal boundary lines (TP / SL / Entry)
    applyDash(ctx, drawing.lineStyle ?? 'solid');
    ctx.lineWidth = lw;

    ctx.strokeStyle = tpColor;
    ctx.beginPath();
    ctx.moveTo(left, yTP);
    ctx.lineTo(left + boxW, yTP);
    ctx.stroke();

    ctx.strokeStyle = slColor;
    ctx.beginPath();
    ctx.moveTo(left, ySL);
    ctx.lineTo(left + boxW, ySL);
    ctx.stroke();

    ctx.strokeStyle = entryColor;
    ctx.lineWidth = Math.max(1.5, lw);
    ctx.beginPath();
    ctx.moveTo(left, yEntry);
    ctx.lineTo(left + boxW, yEntry);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawTvPill = (
      lines: string[],
      cx: number,
      topY: number,
      bg: string,
      borderColor: string | null,
      textColor = '#ffffff'
    ) => {
      ctx.save();
      ctx.font = '600 11px "Plus Jakarta Sans", "JetBrains Mono", sans-serif';
      const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const padX = 12;
      const lineH = 15;
      const h = lines.length * lineH + 10;
      const w = maxW + padX * 2;
      const x = Math.max(6, Math.min(mapper.plotWidth - w - 6, cx - w / 2));
      const y = Math.max(4, Math.min(mapper.plotHeight - h - 4, topY));
      const r = 5;

      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = bg;
      ctx.fill();
      if (borderColor) {
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      lines.forEach((line, idx) => {
        ctx.fillText(line, x + w / 2, y + 16 + idx * lineH);
      });
      ctx.restore();
    };

    const isBuy = drawing.direction === 'BUY';
    const tpText = `Target: ${stats.tpDistancePrice.toFixed(decimals)} (${stats.tpDistancePercent.toFixed(3)}%) ${stats.tpDistanceDisplay} ${stats.distanceUnit}, Amount: $${stats.potentialProfit.toFixed(2)}`;
    const slText = `Stop: ${stats.slDistancePrice.toFixed(decimals)} (${stats.slDistancePercent.toFixed(3)}%) ${stats.slDistanceDisplay} ${stats.distanceUnit}, Amount: $${stats.riskAmount.toFixed(2)}`;
    const pnlText = `${openPnL >= 0 ? '' : '-'}${Math.abs(openPnL).toFixed(2)}`;
    const centerLine1 = `Open PnL: $${pnlText}, Qty: ${stats.lotSize.toFixed(2)}`;
    const centerLine2 = `Risk/reward ratio: ${stats.riskReward.toFixed(2)}`;

    const tpPillTop = isBuy ? yTP - 32 : yTP + 7;
    const slPillTop = isBuy ? ySL + 7 : ySL - 32;
    const centerPillTop = isBuy ? yEntry - 44 : yEntry + 6;
    const centerBg = openPnL >= 0 ? '#089981' : '#f23645';

    drawTvPill([tpText], midX, tpPillTop, tpColor, null);
    drawTvPill([slText], midX, slPillTop, slColor, null);
    drawTvPill([centerLine1, centerLine2], midX, centerPillTop, centerBg, '#ffffff');

    // TradingView-style Blue Corner & Entry Anchor Handles
    const drawSquareHandle = (hx: number, hy: number) => {
      ctx.save();
      ctx.fillStyle = drawing.locked ? '#475569' : '#0f172a';
      ctx.strokeStyle = drawing.locked ? '#94a3b8' : '#2962ff';
      ctx.lineWidth = 2;
      ctx.fillRect(hx - 4.5, hy - 4.5, 9, 9);
      ctx.strokeRect(hx - 4.5, hy - 4.5, 9, 9);
      ctx.restore();
    };
    const drawCircleHandle = (hx: number, hy: number) => {
      ctx.save();
      ctx.fillStyle = drawing.locked ? '#475569' : '#0f172a';
      ctx.strokeStyle = drawing.locked ? '#94a3b8' : '#2962ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    if (isSelected || true) {
      drawCircleHandle(left, yEntry);
      drawSquareHandle(left + boxW, yEntry);
      drawSquareHandle(left, yTP);
      drawSquareHandle(left, ySL);
    }
    ctx.restore();
    return;
  }

  // 4. Unified Vector Drawings (All Categories)
  if (isVectorDrawing(drawing)) {
    renderVectorDrawing(ctx, drawing, mapper, candles, decimals, isSelected, onAsyncAssetReady);
  }
  ctx.restore();
}

function renderVectorDrawing(
  ctx: CanvasRenderingContext2D,
  d: VectorDrawing,
  mapper: CoordMapper,
  candles: CandlePoint[],
  decimals: number,
  isSelected: boolean,
  onAsyncAssetReady?: () => void
) {
  const coords = d.points.map((pt) => ({
    x: mapper.timeToX(pt.time),
    y: mapper.priceToY(pt.price),
    pt,
  }));
  if (coords.length === 0 || coords.some((c) => c.x === null || c.y === null)) {
    return;
  }
  const pts = coords.map((c) => ({x: c.x as number, y: c.y as number, pt: c.pt}));
  const p0 = pts[0];
  const p1 = pts[1] ?? p0;
  const p2 = pts[2] ?? p1;
  const p3 = pts[3] ?? p2;
  const color = d.color || '#f3c64f';
  const bgColor = d.bgColor || color;
  const lw = d.lineWidth || 1.5;
  const fillAlpha = d.fillOpacity ?? 0.14;

  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  applyDash(ctx, d.lineStyle);

  switch (d.type) {
    // ───────── TREND LINE TOOLS ─────────
    case 'ray':
    case 'extended_line': {
      const {ax, ay, bx, by} = extendRayPoints(
        p0.x,
        p0.y,
        p1.x,
        p1.y,
        mapper.plotWidth,
        mapper.plotHeight,
        d.type === 'extended_line' || Boolean(d.extendLeft),
        true
      );
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      break;
    }

    case 'info_line': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      const diff = p1.pt.price - p0.pt.price;
      const pct = p0.pt.price !== 0 ? (diff / p0.pt.price) * 100 : 0;
      const bars = Math.max(1, Math.round(Math.abs(p1.pt.time - p0.pt.time) / mapper.stepSec));
      const deg = ((-Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI).toFixed(1);
      const midX = (p0.x + p1.x) / 2;
      const midY = (p0.y + p1.y) / 2;
      drawBadge(
        ctx,
        `${diff >= 0 ? '+' : ''}${diff.toFixed(decimals)} (${pct.toFixed(2)}%) · ${bars}b · ${deg}°`,
        midX + 6,
        midY - 8,
        color
      );
      break;
    }

    case 'trend_angle': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      // Horizontal reference + angle arc
      const refLen = Math.min(70, Math.max(30, Math.abs(p1.x - p0.x)));
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = hexToRgba(color, 0.65);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x + refLen, p0.y);
      ctx.stroke();
      ctx.restore();

      const rad = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const deg = ((-rad * 180) / Math.PI).toFixed(1);
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 26, Math.min(0, rad), Math.max(0, rad));
      ctx.stroke();
      drawBadge(ctx, `${deg}°`, p0.x + 30, p0.y - 6, color);
      break;
    }

    case 'hray': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(mapper.plotWidth, p0.y);
      ctx.stroke();
      drawBadge(ctx, p0.pt.price.toFixed(decimals), p0.x + 6, p0.y - 5, color);
      break;
    }

    case 'vline': {
      ctx.beginPath();
      ctx.moveTo(p0.x, 0);
      ctx.lineTo(p0.x, mapper.plotHeight);
      ctx.stroke();
      const dt = new Date(p0.pt.time * 1000).toISOString().slice(5, 16).replace('T', ' ');
      drawBadge(ctx, dt, p0.x + 6, 20, color);
      break;
    }

    case 'cross_line': {
      ctx.beginPath();
      ctx.moveTo(0, p0.y);
      ctx.lineTo(mapper.plotWidth, p0.y);
      ctx.moveTo(p0.x, 0);
      ctx.lineTo(p0.x, mapper.plotHeight);
      ctx.stroke();
      drawBadge(ctx, p0.pt.price.toFixed(decimals), p0.x + 8, p0.y - 6, color);
      break;
    }

    // ───────── CHANNEL & PITCHFORK TOOLS ─────────
    case 'parallel_channel': {
      if (pts.length < 2) break;
      const offsetX = pts.length >= 3 ? p2.x - p0.x : 0;
      const offsetY = pts.length >= 3 ? p2.y - p0.y : 42;
      const base = extendRayPoints(
        p0.x,
        p0.y,
        p1.x,
        p1.y,
        mapper.plotWidth,
        mapper.plotHeight,
        Boolean(d.extendLeft),
        Boolean(d.extendRight)
      );
      const top = {
        ax: base.ax + offsetX,
        ay: base.ay + offsetY,
        bx: base.bx + offsetX,
        by: base.by + offsetY,
      };

      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(base.ax, base.ay);
      ctx.lineTo(base.bx, base.by);
      ctx.lineTo(top.bx, top.by);
      ctx.lineTo(top.ax, top.ay);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(base.ax, base.ay);
      ctx.lineTo(base.bx, base.by);
      ctx.moveTo(top.ax, top.ay);
      ctx.lineTo(top.bx, top.by);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = hexToRgba(color, 0.65);
      ctx.beginPath();
      ctx.moveTo((base.ax + top.ax) / 2, (base.ay + top.ay) / 2);
      ctx.lineTo((base.bx + top.bx) / 2, (base.by + top.by) / 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'flat_top_channel':
    case 'flat_bottom_channel': {
      const flatY = p2.y;
      const topLeft = d.type === 'flat_top_channel' ? {x: p0.x, y: flatY} : {x: p0.x, y: p0.y};
      const topRight = d.type === 'flat_top_channel' ? {x: p1.x, y: flatY} : {x: p1.x, y: p1.y};
      const botLeft = d.type === 'flat_top_channel' ? {x: p0.x, y: p0.y} : {x: p0.x, y: flatY};
      const botRight = d.type === 'flat_top_channel' ? {x: p1.x, y: p1.y} : {x: p1.x, y: flatY};

      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(topLeft.x, topLeft.y);
      ctx.lineTo(topRight.x, topRight.y);
      ctx.lineTo(botRight.x, botRight.y);
      ctx.lineTo(botLeft.x, botLeft.y);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(topLeft.x, topLeft.y);
      ctx.lineTo(topRight.x, topRight.y);
      ctx.moveTo(botLeft.x, botLeft.y);
      ctx.lineTo(botRight.x, botRight.y);
      ctx.stroke();
      break;
    }

    case 'disjoint_channel': {
      const dyP2 = p2.y - p0.y;
      const opLeft = {x: p0.x, y: p0.y + dyP2};
      const opRight = {x: p1.x, y: p1.y - dyP2 * 0.45};
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(opRight.x, opRight.y);
      ctx.lineTo(opLeft.x, opLeft.y);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.moveTo(opLeft.x, opLeft.y);
      ctx.lineTo(opRight.x, opRight.y);
      ctx.stroke();
      break;
    }

    case 'andrews_pitchfork':
    case 'pitchfork':
      renderPitchforkGeometry(ctx, 'standard', pts, mapper, color, bgColor, fillAlpha, lw, d.lineStyle);
      break;
    case 'schiff_pitchfork':
      renderPitchforkGeometry(ctx, 'schiff', pts, mapper, color, bgColor, fillAlpha, lw, d.lineStyle);
      break;
    case 'modified_schiff_pitchfork':
      renderPitchforkGeometry(ctx, 'modified_schiff', pts, mapper, color, bgColor, fillAlpha, lw, d.lineStyle);
      break;
    case 'inside_pitchfork':
      renderPitchforkGeometry(ctx, 'inside', pts, mapper, color, bgColor, fillAlpha, lw, d.lineStyle);
      break;

    case 'regression_trend': {
      const tStart = Math.min(p0.pt.time, p1.pt.time);
      const tEnd = Math.max(p0.pt.time, p1.pt.time);
      const slice = candles.filter((c) => c.time >= tStart && c.time <= tEnd);
      if (slice.length < 3) {
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        break;
      }
      const n = slice.length;
      let sumX = 0,
        sumY = 0,
        sumXY = 0,
        sumXX = 0;
      for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += slice[i].close;
        sumXY += i * slice[i].close;
        sumXX += i * i;
      }
      const denom = n * sumXX - sumX * sumX || 1;
      const slope = (n * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / n;

      let sqErr = 0;
      for (let i = 0; i < n; i++) {
        const pred = intercept + slope * i;
        sqErr += (slice[i].close - pred) ** 2;
      }
      const std = Math.sqrt(sqErr / n);

      const xA = mapper.timeToX(slice[0].time) ?? p0.x;
      const xB = mapper.timeToX(slice[n - 1].time) ?? p1.x;
      const yMidA = mapper.priceToY(intercept) ?? p0.y;
      const yMidB = mapper.priceToY(intercept + slope * (n - 1)) ?? p1.y;
      const yUpA = mapper.priceToY(intercept + 2 * std) ?? yMidA - 30;
      const yUpB = mapper.priceToY(intercept + slope * (n - 1) + 2 * std) ?? yMidB - 30;
      const yDnA = mapper.priceToY(intercept - 2 * std) ?? yMidA + 30;
      const yDnB = mapper.priceToY(intercept + slope * (n - 1) - 2 * std) ?? yMidB + 30;

      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(xA, yUpA);
      ctx.lineTo(xB, yUpB);
      ctx.lineTo(xB, yDnB);
      ctx.lineTo(xA, yDnA);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(xA, yUpA);
      ctx.lineTo(xB, yUpB);
      ctx.moveTo(xA, yDnA);
      ctx.lineTo(xB, yDnB);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(xA, yMidA);
      ctx.lineTo(xB, yMidB);
      ctx.stroke();
      ctx.restore();
      break;
    }

    // ───────── FIBONACCI TOOLS (11) ─────────
    case 'fib_retracement': {
      const levels: FibLevelConfig[] = d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS;
      const xLeft = d.extendLeft ? 0 : Math.min(p0.x, p1.x);
      const xRight = d.extendRight ? mapper.plotWidth : Math.max(p0.x, p1.x, Math.min(p0.x, p1.x) + 120);
      const diffPrice = p1.pt.price - p0.pt.price;

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = hexToRgba(color, 0.55);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.restore();

      const enabled = levels.filter((l) => l.enabled).sort((a, b) => a.value - b.value);
      let prevY: number | null = null;
      for (const lvl of enabled) {
        const priceAtLvl = p1.pt.price - diffPrice * lvl.value;
        const y = mapper.priceToY(priceAtLvl);
        if (y === null) continue;
        const lvlColor = lvl.color || color;

        if (prevY !== null && fillAlpha > 0) {
          ctx.fillStyle = hexToRgba(lvlColor, fillAlpha * 0.75);
          ctx.fillRect(xLeft, Math.min(prevY, y), xRight - xLeft, Math.abs(y - prevY));
        }
        prevY = y;

        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(xLeft, y);
        ctx.lineTo(xRight, y);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(
          `${lvl.value.toFixed(3)} (${priceAtLvl.toFixed(decimals)})`,
          xLeft + 6,
          y - 4
        );
      }
      break;
    }

    case 'fib_extension': {
      const levels = d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_EXTENSION_LEVELS;
      const xLeft = d.extendLeft ? 0 : Math.min(p0.x, p1.x, p2.x);
      const xRight = d.extendRight
        ? mapper.plotWidth
        : Math.max(p2.x + 150, p1.x + 80, p0.x + 80);
      const legMove = p1.pt.price - p0.pt.price;

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = hexToRgba(color, 0.7);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();

      for (const lvl of levels.filter((l) => l.enabled)) {
        const targetPrice = p2.pt.price + legMove * lvl.value;
        const y = mapper.priceToY(targetPrice);
        if (y === null) continue;
        const lvlColor = lvl.color || color;
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(xLeft, y);
        ctx.lineTo(xRight, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`${lvl.value.toFixed(3)} (${targetPrice.toFixed(decimals)})`, xLeft + 6, y - 4);
      }
      break;
    }

    case 'fib_channel': {
      const levels = d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS;
      const ox = p2.x - p0.x;
      const oy = p2.y - p0.y;
      for (const lvl of levels.filter((l) => l.enabled)) {
        const lvlColor = lvl.color || color;
        const {ax, ay, bx, by} = extendRayPoints(
          p0.x + ox * lvl.value,
          p0.y + oy * lvl.value,
          p1.x + ox * lvl.value,
          p1.y + oy * lvl.value,
          mapper.plotWidth,
          mapper.plotHeight,
          Boolean(d.extendLeft),
          Boolean(d.extendRight)
        );
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(lvl.value.toFixed(3), p1.x + ox * lvl.value + 6, p1.y + oy * lvl.value - 3);
      }
      break;
    }

    case 'fib_time_zone': {
      const unitSec = Math.max(mapper.stepSec, p1.pt.time - p0.pt.time);
      const fibNums = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55];
      for (const f of fibNums) {
        const x = mapper.timeToX(p0.pt.time + unitSec * f);
        if (x === null || x < 0 || x > mapper.plotWidth) continue;
        ctx.strokeStyle = hexToRgba(color, f <= 1 ? 0.9 : 0.65);
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapper.plotHeight);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`${f}`, x + 4, 16);
      }
      break;
    }

    case 'fib_speed_arc': {
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const dist = Math.max(12, Math.hypot(dx, dy));
      const baseAngle = Math.atan2(dy, dx);
      const ratios = (d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS).filter(
        (l) => l.enabled && l.value > 0
      );

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.restore();

      for (const lvl of ratios) {
        const r = dist * lvl.value;
        const lvlColor = lvl.color || color;
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, r, baseAngle - Math.PI / 2, baseAngle + Math.PI / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(
          lvl.value.toFixed(3),
          p0.x + Math.cos(baseAngle) * r + 4,
          p0.y + Math.sin(baseAngle) * r
        );
      }
      break;
    }

    case 'fib_trend_time':
    case 'fib_time_projection': {
      const spanSec = p1.pt.time - p0.pt.time;
      const ratios = (d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_EXTENSION_LEVELS).filter(
        (l) => l.enabled
      );

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();

      let prevX: number | null = null;
      for (const lvl of ratios) {
        const targetTime = p2.pt.time + spanSec * lvl.value;
        const x = mapper.timeToX(targetTime);
        if (x === null) continue;
        const lvlColor = lvl.color || color;
        if (d.type === 'fib_time_projection' && prevX !== null && fillAlpha > 0) {
          ctx.fillStyle = hexToRgba(lvlColor, fillAlpha * 0.45);
          ctx.fillRect(Math.min(prevX, x), 0, Math.abs(x - prevX), mapper.plotHeight);
        }
        prevX = x;
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapper.plotHeight);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`${lvl.value.toFixed(3)}`, x + 4, 28);
      }
      break;
    }

    case 'fib_circles': {
      const rBase = Math.max(10, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      const ratios = (d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS).filter(
        (l) => l.enabled && l.value > 0
      );
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.restore();

      for (const lvl of ratios) {
        const r = rBase * lvl.value;
        const lvlColor = lvl.color || color;
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lvlColor;
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(lvl.value.toFixed(3), p0.x + r + 4, p0.y);
      }
      break;
    }

    case 'fib_spiral': {
      const r0 = Math.max(8, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const phi = 1.61803398875;
      const b = Math.log(phi) / (Math.PI / 2);

      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      applyDash(ctx, d.lineStyle);
      ctx.beginPath();
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const theta = -Math.PI * 2 + (i / steps) * Math.PI * 6;
        const r = (r0 / 6) * Math.exp(b * theta);
        if (r > Math.max(mapper.plotWidth, mapper.plotHeight) * 2) break;
        const x = p0.x + r * Math.cos(startAngle + theta);
        const y = p0.y + r * Math.sin(startAngle + theta);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }

    case 'fib_wedge': {
      const a1 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const a2 = Math.atan2(p2.y - p0.y, p2.x - p0.x);
      const rMax = Math.max(
        20,
        Math.hypot(p1.x - p0.x, p1.y - p0.y),
        Math.hypot(p2.x - p0.x, p2.y - p0.y)
      );
      const startA = Math.min(a1, a2);
      const endA = Math.max(a1, a2);
      const sweep = endA - startA > Math.PI ? startA + Math.PI * 2 : endA;
      const fromA = endA - startA > Math.PI ? endA : startA;

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x + Math.cos(a1) * rMax, p0.y + Math.sin(a1) * rMax);
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x + Math.cos(a2) * rMax, p0.y + Math.sin(a2) * rMax);
      ctx.stroke();

      const ratios = (d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS).filter(
        (l) => l.enabled && l.value > 0 && l.value <= 1.2
      );
      for (const lvl of ratios) {
        ctx.strokeStyle = lvl.color || color;
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, rMax * lvl.value, fromA, sweep);
        ctx.stroke();
      }
      break;
    }

    case 'pitchfan': {
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const ratios = (d.fibLevels?.length ? d.fibLevels : DEFAULT_FIB_LEVELS).filter(
        (l) => l.enabled && l.value <= 1
      );
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();

      for (const lvl of ratios) {
        const tx = p1.x + (p2.x - p1.x) * lvl.value;
        const ty = p1.y + (p2.y - p1.y) * lvl.value;
        const {ax, ay, bx, by} = extendRayPoints(
          p0.x,
          p0.y,
          tx,
          ty,
          mapper.plotWidth,
          mapper.plotHeight,
          false,
          true
        );
        ctx.strokeStyle = lvl.color || color;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      const med = extendRayPoints(p0.x, p0.y, midX, midY, mapper.plotWidth, mapper.plotHeight, false, true);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw + 0.6;
      ctx.beginPath();
      ctx.moveTo(med.ax, med.ay);
      ctx.lineTo(med.bx, med.by);
      ctx.stroke();
      break;
    }

    // ───────── GANN TOOLS (6) ─────────
    case 'gann_box':
    case 'gann_square':
    case 'gann_square_fixed': {
      const left = Math.min(p0.x, p1.x);
      let top = Math.min(p0.y, p1.y);
      let w = Math.max(18, Math.abs(p1.x - p0.x));
      let h = Math.max(18, Math.abs(p1.y - p0.y));
      if (d.type === 'gann_square_fixed') {
        const side = Math.max(w, h);
        w = side;
        h = side;
        top = p1.y < p0.y ? p0.y - side : p0.y;
      }

      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.fillRect(left, top, w, h);
      ctx.strokeRect(left, top, w, h);

      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left + w, top + h);
      ctx.moveTo(left + w, top);
      ctx.lineTo(left, top + h);
      ctx.stroke();

      const divisions =
        d.type === 'gann_box' ? [0.25, 0.382, 0.5, 0.618, 0.75] : [0.25, 0.5, 0.75];
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = hexToRgba(color, 0.65);
      for (const r of divisions) {
        ctx.beginPath();
        ctx.moveTo(left + w * r, top);
        ctx.lineTo(left + w * r, top + h);
        ctx.moveTo(left, top + h * r);
        ctx.lineTo(left + w, top + h * r);
        ctx.stroke();
      }
      ctx.restore();

      if (d.type === 'gann_square' || d.type === 'gann_square_fixed') {
        ctx.save();
        ctx.strokeStyle = hexToRgba(color, 0.75);
        ctx.beginPath();
        ctx.ellipse(left + w / 2, top + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(left + w / 2, top);
        ctx.lineTo(left + w, top + h / 2);
        ctx.lineTo(left + w / 2, top + h);
        ctx.lineTo(left, top + h / 2);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'gann_fan':
    case 'gann_angles': {
      const angles: GannAngleConfig[] = d.gannAngles?.length ? d.gannAngles : DEFAULT_GANN_ANGLES;
      const dx = Math.abs(p1.x - p0.x) < 6 ? 80 : p1.x - p0.x;
      const dy = Math.abs(p1.y - p0.y) < 6 ? -60 : p1.y - p0.y;

      for (const ang of angles.filter((a) => a.enabled)) {
        const angColor = ang.color || color;
        const tx = p0.x + dx;
        const ty = p0.y + dy * ang.slope;
        const {ax, ay, bx, by} = extendRayPoints(
          p0.x,
          p0.y,
          tx,
          ty,
          mapper.plotWidth,
          mapper.plotHeight,
          false,
          true
        );
        ctx.strokeStyle = angColor;
        ctx.lineWidth = ang.ratio === '1x1' ? lw + 0.75 : lw;
        applyDash(ctx, d.lineStyle);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = angColor;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        const lx = Math.max(12, Math.min(mapper.plotWidth - 36, p0.x + dx * 1.15));
        const ly = Math.max(14, Math.min(mapper.plotHeight - 10, p0.y + dy * ang.slope * 1.15));
        ctx.fillText(ang.ratio, lx, ly);
      }
      break;
    }

    case 'gann_grid': {
      const vx = Math.abs(p1.x - p0.x) < 12 ? 70 : p1.x - p0.x;
      const vy = Math.abs(p1.y - p0.y) < 12 ? -55 : p1.y - p0.y;
      ctx.strokeStyle = hexToRgba(color, 0.72);
      ctx.lineWidth = lw;
      applyDash(ctx, d.lineStyle);
      for (let i = -5; i <= 5; i++) {
        const ox = p0.x + i * vx;
        const {ax, ay, bx, by} = extendRayPoints(
          ox,
          p0.y,
          ox + vx,
          p0.y + vy,
          mapper.plotWidth,
          mapper.plotHeight,
          true,
          true
        );
        const opp = extendRayPoints(
          ox,
          p0.y,
          ox + vx,
          p0.y - vy,
          mapper.plotWidth,
          mapper.plotHeight,
          true,
          true
        );
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.moveTo(opp.ax, opp.ay);
        ctx.lineTo(opp.bx, opp.by);
        ctx.stroke();
      }
      break;
    }

    // ───────── MEASUREMENT & PATTERN TOOLS ─────────
    case 'price_range':
    case 'date_range':
    case 'price_date_range':
    case 'measure': {
      const left = Math.min(p0.x, p1.x);
      const top = Math.min(p0.y, p1.y);
      const w = Math.max(6, Math.abs(p1.x - p0.x));
      const h = Math.max(6, Math.abs(p1.y - p0.y));
      const diff = p1.pt.price - p0.pt.price;
      const pct = p0.pt.price !== 0 ? (diff / p0.pt.price) * 100 : 0;
      const bars = Math.max(1, Math.round(Math.abs(p1.pt.time - p0.pt.time) / mapper.stepSec));
      const dur = formatDuration(p1.pt.time - p0.pt.time);
      const tone = diff >= 0 ? '#4ade80' : '#f87171';

      if (d.type === 'date_range') {
        ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
        ctx.fillRect(left, 0, w, mapper.plotHeight);
        ctx.strokeRect(left, 0, w, mapper.plotHeight);
        drawBadge(ctx, `${bars} bars · ${dur}`, left + 6, Math.min(p0.y, p1.y), color);
      } else if (d.type === 'measure') {
        ctx.fillStyle = hexToRgba(tone, 0.14);
        ctx.fillRect(left, top, w, h);
        ctx.strokeStyle = tone;
        ctx.strokeRect(left, top, w, h);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        drawBadge(
          ctx,
          `${diff >= 0 ? '+' : ''}${diff.toFixed(decimals)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%) · ${bars}b / ${dur}`,
          left + 4,
          top - 6,
          tone
        );
      } else {
        ctx.fillStyle = hexToRgba(tone, fillAlpha);
        ctx.fillRect(left, top, w, h);
        ctx.strokeStyle = tone;
        ctx.strokeRect(left, top, w, h);
        const label =
          d.type === 'price_range'
            ? `${diff >= 0 ? '+' : ''}${diff.toFixed(decimals)} (${pct.toFixed(2)}%)`
            : `${diff >= 0 ? '+' : ''}${diff.toFixed(decimals)} (${pct.toFixed(2)}%) · ${bars} bars (${dur})`;
        drawBadge(ctx, label, left + 4, top - 6, tone);
      }
      break;
    }

    case 'bars_pattern':
    case 'ghost_feed': {
      const tStart = Math.min(p0.pt.time, p1.pt.time);
      const tEnd = Math.max(p0.pt.time, p1.pt.time);
      const sample = candles.filter((c) => c.time >= tStart && c.time <= tEnd).slice(0, 32);
      const barCount = Math.max(8, sample.length || 14);
      const spanX = Math.max(40, Math.abs(p1.x - p0.x));
      const barStep = spanX / barCount;

      if (d.type === 'bars_pattern' && sample.length >= 2) {
        // Clone sampled price shape forward after p1
        const originPrice = sample[0].open;
        const priceOffset = p1.pt.price - originPrice;
        ctx.save();
        ctx.strokeStyle = hexToRgba(color, 0.85);
        ctx.fillStyle = hexToRgba(bgColor, 0.25);
        ctx.beginPath();
        sample.forEach((c, idx) => {
          const cx = p1.x + idx * barStep;
          const cy = mapper.priceToY(c.close + priceOffset);
          if (cy === null) return;
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();

        // Also highlight source bracket
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(
          Math.min(p0.x, p1.x),
          Math.min(p0.y, p1.y),
          Math.abs(p1.x - p0.x),
          Math.max(12, Math.abs(p1.y - p0.y))
        );
        ctx.restore();
        drawBadge(ctx, `Pattern (${sample.length}b)`, p1.x + 4, p1.y - 8, color);
      } else {
        // Ghost Feed: deterministic synthetic candlestick silhouette between p0 and p1
        const dir = p1.y < p0.y ? -1 : 1;
        const bodyAmplitude = Math.max(14, Math.abs(p1.y - p0.y));
        const count = 16;
        const dx = (p1.x - p0.x) / count;
        ctx.save();
        for (let i = 0; i < count; i++) {
          const progress = i / count;
          const nextProg = (i + 1) / count;
          const wave = Math.sin(i * 1.45) * bodyAmplitude * 0.16;
          const nextWave = Math.sin((i + 1) * 1.45) * bodyAmplitude * 0.16;
          const openY = p0.y + dir * progress * bodyAmplitude + wave;
          const closeY = p0.y + dir * nextProg * bodyAmplitude + nextWave;
          const cx = p0.x + i * dx;
          const isUp = closeY < openY;
          ctx.fillStyle = isUp ? 'rgba(74, 222, 128, 0.35)' : 'rgba(248, 113, 113, 0.35)';
          ctx.strokeStyle = isUp ? '#4ade80' : '#f87171';
          ctx.lineWidth = 1;
          const highY = Math.min(openY, closeY) - 6;
          const lowY = Math.max(openY, closeY) + 6;
          ctx.beginPath();
          ctx.moveTo(cx, highY);
          ctx.lineTo(cx, lowY);
          ctx.stroke();
          const bw = Math.max(3, Math.abs(dx) * 0.65);
          ctx.fillRect(cx - bw / 2, Math.min(openY, closeY), bw, Math.max(2, Math.abs(closeY - openY)));
        }
        ctx.restore();
        drawBadge(ctx, 'Ghost Feed', p0.x + 6, Math.min(p0.y, p1.y) - 8, color);
      }
      break;
    }

    case 'projection_tool': {
      // Triangle cone / vector from p0 through p1 to p2 + mirrored projection band
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x + dx, p2.y + dy);
      ctx.stroke();
      ctx.restore();
      const targetPrice = p2.pt.price + (p2.pt.price - p1.pt.price);
      drawBadge(ctx, `Target ${targetPrice.toFixed(decimals)}`, p2.x + 6, p2.y - 6, color);
      break;
    }

    // ───────── GEOMETRIC SHAPES (10) ─────────
    case 'rectangle': {
      const left = d.extendLeft ? 0 : Math.min(p0.x, p1.x);
      const top = Math.min(p0.y, p1.y);
      const right = d.extendRight ? mapper.plotWidth : Math.max(p0.x, p1.x);
      const w = Math.max(8, right - left);
      const h = Math.max(6, Math.abs(p1.y - p0.y));
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.fillRect(left, top, w, h);
      ctx.strokeRect(left, top, w, h);
      break;
    }

    case 'rotated_rectangle': {
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const proj = (p2.x - p0.x) * nx + (p2.y - p0.y) * ny;
      const ox = nx * proj;
      const oy = ny * proj;
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x + ox, p1.y + oy);
      ctx.lineTo(p0.x + ox, p0.y + oy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'circle': {
      const r = Math.max(8, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'ellipse': {
      const cx = (p0.x + p1.x) / 2;
      const cy = (p0.y + p1.y) / 2;
      const rx = Math.max(8, Math.abs(p1.x - p0.x) / 2);
      const ry = Math.max(6, Math.abs(p1.y - p0.y) / 2);
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'triangle': {
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      if (pts.length >= 3) ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'polyline':
    case 'path': {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      if (d.type === 'path' && pts.length >= 2) {
        const last = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        drawArrowHead(ctx, prev.x, prev.y, last.x, last.y, color, 11);
      }
      break;
    }

    case 'arc': {
      const r = Math.max(12, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      const a1 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const a2 = Math.atan2(p2.y - p0.y, p2.x - p0.x);
      ctx.fillStyle = hexToRgba(bgColor, fillAlpha * 0.7);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.arc(p0.x, p0.y, r, a1, a2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, r, a1, a2);
      ctx.stroke();
      break;
    }

    case 'curve': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
      ctx.stroke();
      break;
    }

    case 'double_curve': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      ctx.stroke();
      break;
    }

    // ───────── BRUSH & ARROW TOOLS (7) ─────────
    case 'brush':
    case 'highlighter': {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (d.type === 'highlighter') {
        ctx.strokeStyle = hexToRgba(color, 0.36);
        ctx.lineWidth = Math.max(14, lw * 6);
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(2, lw);
      }
      ctx.setLineDash([]);
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) {
          ctx.moveTo(p.x, p.y);
        } else {
          const prev = pts[idx - 1];
          const mx = (prev.x + p.x) / 2;
          const my = (prev.y + p.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
        }
      });
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'arrow':
    case 'arrow_marker': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      drawArrowHead(ctx, p0.x, p0.y, p1.x, p1.y, color, d.type === 'arrow' ? 13 : 10);
      break;
    }

    case 'arrow_up':
    case 'arrow_down': {
      const isUp = d.type === 'arrow_up';
      const tipColor = d.color || (isUp ? '#4ade80' : '#f87171');
      ctx.save();
      ctx.fillStyle = tipColor;
      ctx.strokeStyle = '#040711';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (isUp) {
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p0.x - 8, p0.y + 12);
        ctx.lineTo(p0.x - 3, p0.y + 12);
        ctx.lineTo(p0.x - 3, p0.y + 22);
        ctx.lineTo(p0.x + 3, p0.y + 22);
        ctx.lineTo(p0.x + 3, p0.y + 12);
        ctx.lineTo(p0.x + 8, p0.y + 12);
      } else {
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p0.x - 8, p0.y - 12);
        ctx.lineTo(p0.x - 3, p0.y - 12);
        ctx.lineTo(p0.x - 3, p0.y - 22);
        ctx.lineTo(p0.x + 3, p0.y - 22);
        ctx.lineTo(p0.x + 3, p0.y - 12);
        ctx.lineTo(p0.x + 8, p0.y - 12);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'callout_arrow': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      drawArrowHead(ctx, p1.x, p1.y, p0.x, p0.y, color, 10);
      const text = d.text || 'Key Level';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = Math.max(76, ctx.measureText(text).width + 18);
      ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
      ctx.strokeStyle = color;
      ctx.fillRect(p1.x - w / 2, p1.y - 14, w, 24);
      ctx.strokeRect(p1.x - w / 2, p1.y - 14, w, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(text, p1.x - w / 2 + 9, p1.y + 2);
      break;
    }

    // ───────── TEXT & ANNOTATIONS (13) ─────────
    case 'text': {
      const label = d.text || 'Chart Text';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      const w = ctx.measureText(label).width + 14;
      ctx.fillStyle = hexToRgba(bgColor, 0.22);
      ctx.fillRect(p0.x, p0.y - 22, w, 22);
      ctx.fillStyle = 'rgba(7, 13, 28, 0.82)';
      ctx.fillRect(p0.x, p0.y - 22, w, 22);
      ctx.strokeStyle = hexToRgba(color, 0.75);
      ctx.strokeRect(p0.x, p0.y - 22, w, 22);
      ctx.fillStyle = color;
      ctx.fillText(label, p0.x + 7, p0.y - 7);
      break;
    }

    case 'callout':
    case 'price_note': {
      const label =
        d.type === 'price_note'
          ? `${p0.pt.price.toFixed(decimals)} · ${d.text || 'Price Note'}`
          : d.text || 'Callout Note';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = Math.max(92, ctx.measureText(label).width + 18);
      ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
      ctx.strokeStyle = color;
      ctx.fillRect(p1.x, p1.y - 14, w, 24);
      ctx.strokeRect(p1.x, p1.y - 14, w, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, p1.x + 8, p1.y + 2);
      break;
    }

    case 'note': {
      const label = d.text || 'Analysis Note';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = Math.max(96, ctx.measureText(label).width + 20);
      ctx.fillStyle = '#0c1428';
      ctx.strokeStyle = color;
      ctx.fillRect(p0.x + 8, p0.y - 34, w, 28);
      ctx.strokeRect(p0.x + 8, p0.y - 34, w, 28);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, p0.x + 16, p0.y - 16);
      break;
    }

    case 'price_label': {
      const txt = `${p0.pt.price.toFixed(decimals)}`;
      drawBadge(ctx, `▶ ${txt}`, p0.x, p0.y + 6, color, '#0c1428');
      break;
    }

    case 'pin': {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p0.x, p0.y - 14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - 7);
      ctx.lineTo(p0.x, p0.y);
      ctx.stroke();
      if (d.text) drawBadge(ctx, d.text, p0.x + 10, p0.y - 10, color);
      break;
    }

    case 'table': {
      const rows =
        d.tableRows && d.tableRows.length > 0
          ? d.tableRows
          : [
              {label: 'Symbol', value: d.symbol},
              {label: 'Anchor', value: p0.pt.price.toFixed(decimals)},
              {label: 'Bias', value: d.text || 'Neutral'},
            ];
      const rowH = 20;
      const colW1 = 84;
      const colW2 = 96;
      const w = colW1 + colW2;
      const h = (rows.length + 1) * rowH;

      ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
      ctx.strokeStyle = color;
      ctx.fillRect(p0.x, p0.y, w, h);
      ctx.strokeRect(p0.x, p0.y, w, h);

      ctx.fillStyle = hexToRgba(bgColor, 0.25);
      ctx.fillRect(p0.x, p0.y, w, rowH);
      ctx.fillStyle = color;
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(d.text || 'Analysis Matrix', p0.x + 8, p0.y + 14);

      ctx.font = '500 10px "JetBrains Mono", monospace';
      rows.forEach((r, idx) => {
        const ry = p0.y + (idx + 1) * rowH;
        ctx.strokeStyle = 'rgba(27, 41, 74, 0.8)';
        ctx.beginPath();
        ctx.moveTo(p0.x, ry);
        ctx.lineTo(p0.x + w, ry);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(r.label.slice(0, 11), p0.x + 8, ry + 13);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(r.value.slice(0, 13), p0.x + colW1 + 4, ry + 13);
      });
      break;
    }

    case 'comment': {
      const label = d.text || 'Comment';
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      const w = Math.max(96, ctx.measureText(label).width + 20);
      ctx.fillStyle = 'rgba(12, 20, 40, 0.95)';
      ctx.strokeStyle = color;
      ctx.fillRect(p0.x, p0.y - 34, w, 26);
      ctx.strokeRect(p0.x, p0.y - 34, w, 26);
      // Speech tail
      ctx.beginPath();
      ctx.moveTo(p0.x + 10, p0.y - 8);
      ctx.lineTo(p0.x + 4, p0.y);
      ctx.lineTo(p0.x + 18, p0.y - 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, p0.x + 10, p0.y - 17);
      break;
    }

    case 'marker': {
      ctx.fillStyle = hexToRgba(bgColor, 0.25);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (d.text) drawBadge(ctx, d.text, p0.x + 14, p0.y + 4, color);
      break;
    }

    case 'signpost': {
      const label = d.text || 'Setup Target';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = Math.max(84, ctx.measureText(label).width + 22);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x, p0.y - 34);
      ctx.stroke();
      ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - 34);
      ctx.lineTo(p0.x + w - 8, p0.y - 34);
      ctx.lineTo(p0.x + w, p0.y - 24);
      ctx.lineTo(p0.x + w - 8, p0.y - 14);
      ctx.lineTo(p0.x, p0.y - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(label, p0.x + 8, p0.y - 20);
      break;
    }

    case 'flag': {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x, p0.y - 30);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - 30);
      ctx.lineTo(p0.x + 22, p0.y - 23);
      ctx.lineTo(p0.x, p0.y - 16);
      ctx.closePath();
      ctx.fill();
      if (d.text) drawBadge(ctx, d.text, p0.x + 26, p0.y - 18, color);
      break;
    }

    case 'image': {
      const left = Math.min(p0.x, p1.x);
      const top = Math.min(p0.y, p1.y);
      const w = Math.max(80, Math.abs(p1.x - p0.x));
      const h = Math.max(54, Math.abs(p1.y - p0.y));
      ctx.fillStyle = 'rgba(7, 13, 28, 0.85)';
      ctx.fillRect(left, top, w, h);
      ctx.strokeRect(left, top, w, h);

      if (d.imageDataUrl) {
        const cached = imageCache.get(d.imageDataUrl);
        if (cached instanceof HTMLImageElement) {
          ctx.drawImage(cached, left + 2, top + 2, w - 4, h - 4);
        } else if (!cached) {
          imageCache.set(d.imageDataUrl, 'loading');
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imageCache.set(d.imageDataUrl!, img);
            onAsyncAssetReady?.();
          };
          img.onerror = () => {
            imageCache.set(d.imageDataUrl!, 'error');
          };
          img.src = d.imageDataUrl;
        }
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(d.text || 'Chart Image (Set URL)', left + 10, top + h / 2 + 4);
      }
      break;
    }

    case 'idea': {
      ctx.fillStyle = 'rgba(212, 175, 55, 0.22)';
      ctx.strokeStyle = '#f3c64f';
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f3c64f';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('★', p0.x - 5.5, p0.y + 4);
      drawBadge(ctx, d.text || 'Trade Idea', p0.x + 16, p0.y + 4, '#f3c64f');
      break;
    }

    // ───────── ELLIOTT WAVE (4) ─────────
    case 'elliott_impulse':
    case 'elliott_corrective':
    case 'elliott_abc':
    case 'elliott_triangle': {
      const tags =
        d.type === 'elliott_impulse'
          ? ['0', '(1)', '(2)', '(3)', '(4)', '(5)']
          : d.type === 'elliott_triangle'
          ? ['0', 'A', 'B', 'C', 'D', 'E']
          : d.type === 'elliott_abc'
          ? ['0', 'A', 'B', 'C']
          : ['0', '(W)', '(X)', '(Y)'];

      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      if (d.type === 'elliott_triangle' && pts.length >= 5) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = hexToRgba(color, 0.7);
        ctx.beginPath();
        ctx.moveTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[3].x, pts[3].y);
        ctx.moveTo(pts[2].x, pts[2].y);
        ctx.lineTo(pts[4].x, pts[4].y);
        ctx.stroke();
        ctx.restore();
      }

      pts.forEach((p, idx) => {
        const tag = tags[idx] ?? `${idx}`;
        const prevY = idx > 0 ? pts[idx - 1].y : p.y + 10;
        const above = p.y <= prevY;
        drawBadge(ctx, tag, p.x - 10, above ? p.y - 10 : p.y + 20, color, '#070d1c');
      });
      break;
    }
  }

  if (isSelected) {
    const showPts =
      d.type === 'brush' || d.type === 'highlighter'
        ? [pts[0], pts[pts.length - 1]]
        : pts.map((p) => ({x: p.x, y: p.y}));
    drawHandles(ctx, showPts, color, d.locked);
  }
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitTestDrawings(
  x: number,
  y: number,
  drawings: ChartDrawing[],
  mapper: CoordMapper
): {drawingId: string; anchorIndex: number | null} | null {
  const threshold = 9;

  for (let i = drawings.length - 1; i >= 0; i--) {
    const d = drawings[i];
    if (d.hidden) continue;
    const anchors = getDrawingPixelAnchors(d, mapper);

    const isFreehand = d.type === 'brush' || d.type === 'highlighter';
    if (!isFreehand) {
      for (let aIdx = 0; aIdx < anchors.length; aIdx++) {
        if (Math.hypot(x - anchors[aIdx].x, y - anchors[aIdx].y) <= threshold) {
          return {drawingId: d.id, anchorIndex: aIdx};
        }
      }
    }

    if (d.type === 'hline' || (isVectorDrawing(d) && d.type === 'hray')) {
      const priceVal = d.type === 'hline' ? d.price : d.points[0]?.price;
      if (priceVal !== undefined) {
        const py = mapper.priceToY(priceVal);
        if (py !== null && Math.abs(y - py) <= threshold) {
          if (d.type === 'hline' || (anchors[0] && x >= anchors[0].x - threshold)) {
            return {drawingId: d.id, anchorIndex: null};
          }
        }
      }
    } else if (d.type === 'trendline') {
      if (
        anchors.length >= 2 &&
        distToSegment(x, y, anchors[0].x, anchors[0].y, anchors[1].x, anchors[1].y) <= threshold
      ) {
        return {drawingId: d.id, anchorIndex: null};
      }
    } else if (d.type === 'buy_analysis' || d.type === 'sell_analysis') {
      if (anchors.length >= 7) {
        const left = anchors[5].x;
        const right = anchors[6].x;
        const yEntry = anchors[0].y;
        const yTP = anchors[1].y;
        const ySL = anchors[2].y;
        const top = Math.min(yEntry, yTP, ySL);
        const bottom = Math.max(yEntry, yTP, ySL);
        if (x >= left - 8 && x <= right + 8 && y >= top - 8 && y <= bottom + 8) {
          // Clicking directly on Entry / TP / SL lines selects independent vertical drag
          if (Math.abs(y - yEntry) <= 7) return {drawingId: d.id, anchorIndex: 0};
          if (Math.abs(y - yTP) <= 7) return {drawingId: d.id, anchorIndex: 1};
          if (Math.abs(y - ySL) <= 7) return {drawingId: d.id, anchorIndex: 2};
          // Clicking directly on left/right edges resizes horizontal duration
          if (Math.abs(x - left) <= 7) return {drawingId: d.id, anchorIndex: 5};
          if (Math.abs(x - right) <= 7) return {drawingId: d.id, anchorIndex: 6};
          // Clicking anywhere inside shaded zones moves entire position
          return {drawingId: d.id, anchorIndex: null};
        }
      }
    } else if (anchors.length === 1) {
      if (d.type === 'vline') {
        if (Math.abs(x - anchors[0].x) <= threshold) {
          return {drawingId: d.id, anchorIndex: null};
        }
      } else if (d.type === 'cross_line') {
        if (Math.abs(x - anchors[0].x) <= threshold || Math.abs(y - anchors[0].y) <= threshold) {
          return {drawingId: d.id, anchorIndex: null};
        }
      } else if (d.type === 'table') {
        if (
          x >= anchors[0].x - 4 &&
          x <= anchors[0].x + 184 &&
          y >= anchors[0].y - 4 &&
          y <= anchors[0].y + 110
        ) {
          return {drawingId: d.id, anchorIndex: null};
        }
      } else if (
        x >= anchors[0].x - 18 &&
        x <= anchors[0].x + 140 &&
        y >= anchors[0].y - 40 &&
        y <= anchors[0].y + 24
      ) {
        return {drawingId: d.id, anchorIndex: null};
      }
    } else if (anchors.length >= 2) {
      for (let k = 0; k < anchors.length - 1; k++) {
        if (
          distToSegment(
            x,
            y,
            anchors[k].x,
            anchors[k].y,
            anchors[k + 1].x,
            anchors[k + 1].y
          ) <= threshold
        ) {
          return {drawingId: d.id, anchorIndex: null};
        }
      }
      const xs = anchors.map((p) => p.x);
      const ys = anchors.map((p) => p.y);
      const left = Math.min(...xs);
      const right = Math.max(...xs);
      const top = Math.min(...ys);
      const bottom = Math.max(...ys);
      if (x >= left - 6 && x <= right + 6 && y >= top - 6 && y <= bottom + 6) {
        return {drawingId: d.id, anchorIndex: null};
      }
    }
  }
  return null;
}

export function createVectorDrawing(
  type: VectorDrawingType,
  symbol: string,
  points: TrendlinePoint[],
  style: DrawingStyleConfig,
  text?: string
): VectorDrawing {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    type,
    symbol,
    points,
    color: style.color,
    bgColor: style.bgColor || style.color,
    lineWidth: style.lineWidth,
    lineStyle: style.lineStyle,
    fillOpacity: style.fillOpacity,
    extendLeft: style.extendLeft,
    extendRight: style.extendRight,
    locked: false,
    hidden: false,
    text,
    tableRows:
      type === 'table'
        ? [
            {label: 'Symbol', value: symbol},
            {label: 'Entry', value: points[0]?.price.toFixed(2) ?? '0'},
            {label: 'Bias', value: 'Bullish / Bearish'},
          ]
        : undefined,
    fibLevels:
      type === 'fib_extension' || type === 'fib_trend_time' || type === 'fib_time_projection'
        ? style.fibLevels ?? DEFAULT_FIB_EXTENSION_LEVELS
        : type.startsWith('fib_') || type === 'pitchfan'
        ? style.fibLevels ?? DEFAULT_FIB_LEVELS
        : undefined,
    gannAngles: type.startsWith('gann_') ? style.gannAngles ?? DEFAULT_GANN_ANGLES : undefined,
  };
}
