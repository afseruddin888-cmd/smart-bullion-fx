import {computeEstimatedPnL, computeLivePnL} from '../features/demo/demoMath';
import type {PendingDemoOrder, VirtualDemoPosition} from '../types/market';
import type {CoordMapper} from './drawings/drawingRenderer';

export interface OrderDraftPreview {
  active: boolean;
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
}

export interface LivePositionOverride {
  positionId: string;
  stopLoss?: number;
  takeProfit?: number;
}

export interface LivePositionHit {
  kind: 'close' | 'entry' | 'tp' | 'sl' | 'entry_tp_btn' | 'entry_sl_btn' | 'clear_tp' | 'clear_sl';
  positionId: string;
}

interface PillRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ComputedPositionLayout {
  pos: VirtualDemoPosition;
  yEntry: number | null;
  ySL: number | null;
  yTP: number | null;
  entryBox: PillRect | null;
  closeBox: PillRect | null;
  tpPullBox: PillRect | null;
  slPullBox: PillRect | null;
  tpBarBox: PillRect | null;
  tpClearBox: PillRect | null;
  slBarBox: PillRect | null;
  slClearBox: PillRect | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 4
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function pointInRect(px: number, py: number, rect: PillRect | null, pad = 2): boolean {
  if (!rect) return false;
  return (
    px >= rect.x - pad &&
    px <= rect.x + rect.w + pad &&
    py >= rect.y - pad &&
    py <= rect.y + rect.h + pad
  );
}

function computeLayouts(
  ctx: CanvasRenderingContext2D,
  positions: VirtualDemoPosition[],
  mapper: CoordMapper,
  decimals: number,
  liveBid: number,
  liveAsk: number,
  override?: LivePositionOverride | null
): ComputedPositionLayout[] {
  const out: ComputedPositionLayout[] = [];
  const usedEntryYs: number[] = [];

  ctx.save();
  ctx.font = '600 11px "JetBrains Mono", monospace';

  for (const rawPos of positions) {
    if (rawPos.status !== 'open') continue;
    const pos: VirtualDemoPosition =
      override && override.positionId === rawPos.id
        ? {
            ...rawPos,
            stopLoss: override.stopLoss ?? rawPos.stopLoss,
            takeProfit: override.takeProfit ?? rawPos.takeProfit,
          }
        : rawPos;

    const yEntry = mapper.priceToY(pos.entryPrice);
    const ySL = pos.stopLoss > 0 ? mapper.priceToY(pos.stopLoss) : null;
    const yTP = pos.takeProfit > 0 ? mapper.priceToY(pos.takeProfit) : null;

    // Slight horizontal offset if multiple open positions sit at nearly the same Y
    let staggerX = 0;
    if (yEntry !== null) {
      const overlaps = usedEntryYs.filter((py) => Math.abs(py - yEntry) < 26).length;
      staggerX = overlaps * 22;
      usedEntryYs.push(yEntry);
    }

    const exitRef = pos.direction === 'BUY' ? liveBid : liveAsk;
    const livePnL = computeLivePnL(pos, exitRef);
    const pnlSign = livePnL >= 0 ? '+$' : '-$';
    const pnlText = `${pnlSign}${Math.abs(livePnL).toFixed(2)}`;
    const sideText = `${pos.direction} ${pos.lotSize.toFixed(2)}`;

    let entryBox: PillRect | null = null;
    let closeBox: PillRect | null = null;
    let tpPullBox: PillRect | null = null;
    let slPullBox: PillRect | null = null;

    if (yEntry !== null) {
      const sideW = Math.ceil(ctx.measureText(sideText).width) + 14;
      const pnlW = Math.ceil(ctx.measureText(pnlText).width) + 14;
      const tpBtnW = 24;
      const slBtnW = 24;
      const closeW = 22;
      const totalW = sideW + pnlW + tpBtnW + slBtnW + closeW;
      const h = 23;
      const x = Math.max(8, mapper.plotWidth - totalW - 10 - staggerX);
      const y = Math.max(4, Math.min(mapper.plotHeight - h - 4, yEntry - h / 2));

      entryBox = {x, y, w: totalW, h};
      tpPullBox = {x: x + sideW + pnlW, y, w: tpBtnW, h};
      slPullBox = {x: x + sideW + pnlW + tpBtnW, y, w: slBtnW, h};
      closeBox = {x: x + totalW - closeW, y, w: closeW, h};
    }

    let tpBarBox: PillRect | null = null;
    let tpClearBox: PillRect | null = null;
    if (yTP !== null && pos.takeProfit > 0) {
      const estTp = computeEstimatedPnL(
        pos.symbol,
        pos.direction,
        pos.entryPrice,
        pos.takeProfit,
        pos.lotSize
      );
      const rr =
        pos.stopLoss > 0 && Math.abs(pos.entryPrice - pos.stopLoss) > 0
          ? Math.abs(pos.takeProfit - pos.entryPrice) / Math.abs(pos.entryPrice - pos.stopLoss)
          : null;
      const tpSign = estTp >= 0 ? '+$' : '-$';
      const tpBody = `${tpSign}${Math.abs(estTp).toFixed(2)} · ${pos.takeProfit.toFixed(decimals)}${
        rr ? ` · 1:${rr.toFixed(1)}` : ''
      }`;
      const badgeW = 28;
      const bodyW = Math.ceil(ctx.measureText(tpBody).width) + 16;
      const clearW = 20;
      const totalW = badgeW + bodyW + clearW;
      const h = 21;
      const x = Math.max(8, mapper.plotWidth - totalW - 10 - staggerX);
      const y = Math.max(4, Math.min(mapper.plotHeight - h - 4, yTP - h / 2));
      tpBarBox = {x, y, w: totalW, h};
      tpClearBox = {x: x + totalW - clearW, y, w: clearW, h};
    }

    let slBarBox: PillRect | null = null;
    let slClearBox: PillRect | null = null;
    if (ySL !== null && pos.stopLoss > 0) {
      const estSl = computeEstimatedPnL(
        pos.symbol,
        pos.direction,
        pos.entryPrice,
        pos.stopLoss,
        pos.lotSize
      );
      const slSign = estSl <= 0 ? '-$' : '+$';
      const slBody = `${slSign}${Math.abs(estSl).toFixed(2)} · ${pos.stopLoss.toFixed(decimals)}`;
      const badgeW = 28;
      const bodyW = Math.ceil(ctx.measureText(slBody).width) + 16;
      const clearW = 20;
      const totalW = badgeW + bodyW + clearW;
      const h = 21;
      const x = Math.max(8, mapper.plotWidth - totalW - 10 - staggerX);
      const y = Math.max(4, Math.min(mapper.plotHeight - h - 4, ySL - h / 2));
      slBarBox = {x, y, w: totalW, h};
      slClearBox = {x: x + totalW - clearW, y, w: clearW, h};
    }

    out.push({
      pos,
      yEntry,
      ySL,
      yTP,
      entryBox,
      closeBox,
      tpPullBox,
      slPullBox,
      tpBarBox,
      tpClearBox,
      slBarBox,
      slClearBox,
    });
  }

  ctx.restore();
  return out;
}

export function hitTestLivePositions(
  x: number,
  y: number,
  canvas: HTMLCanvasElement | null,
  positions: VirtualDemoPosition[],
  mapper: CoordMapper,
  decimals: number,
  liveBid: number,
  liveAsk: number,
  override?: LivePositionOverride | null
): LivePositionHit | null {
  if (!canvas || positions.length === 0) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const layouts = computeLayouts(ctx, positions, mapper, decimals, liveBid, liveAsk, override);

  // Check newest / topmost first
  for (let i = layouts.length - 1; i >= 0; i--) {
    const l = layouts[i];
    if (pointInRect(x, y, l.closeBox, 2)) {
      return {kind: 'close', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.tpPullBox, 1)) {
      return {kind: 'entry_tp_btn', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.slPullBox, 1)) {
      return {kind: 'entry_sl_btn', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.tpClearBox, 2)) {
      return {kind: 'clear_tp', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.slClearBox, 2)) {
      return {kind: 'clear_sl', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.tpBarBox, 3) || (l.yTP !== null && Math.abs(y - l.yTP) <= 7)) {
      return {kind: 'tp', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.slBarBox, 3) || (l.ySL !== null && Math.abs(y - l.ySL) <= 7)) {
      return {kind: 'sl', positionId: l.pos.id};
    }
    if (pointInRect(x, y, l.entryBox, 2)) {
      return {kind: 'entry', positionId: l.pos.id};
    }
  }
  return null;
}

export function renderLivePositions(
  ctx: CanvasRenderingContext2D,
  positions: VirtualDemoPosition[],
  pendingOrders: PendingDemoOrder[],
  draftPreview: OrderDraftPreview | null,
  mapper: CoordMapper,
  decimals: number,
  liveBid: number,
  liveAsk: number,
  selectedPositionId: string | null,
  override?: LivePositionOverride | null
) {
  ctx.save();
  ctx.font = '600 11px "JetBrains Mono", monospace';

  // 1. Optional Draft Order Preview (while configuring an order in Side Order Panel)
  if (draftPreview && draftPreview.active) {
    const yEntry = mapper.priceToY(draftPreview.entryPrice);
    const yTP = draftPreview.takeProfit > 0 ? mapper.priceToY(draftPreview.takeProfit) : null;
    const ySL = draftPreview.stopLoss > 0 ? mapper.priceToY(draftPreview.stopLoss) : null;

    if (yEntry !== null) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(0, yEntry);
      ctx.lineTo(mapper.plotWidth, yEntry);
      ctx.stroke();

      if (yTP !== null) {
        ctx.strokeStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(0, yTP);
        ctx.lineTo(mapper.plotWidth, yTP);
        ctx.stroke();
        const estP = computeEstimatedPnL(
          draftPreview.symbol,
          draftPreview.direction,
          draftPreview.entryPrice,
          draftPreview.takeProfit,
          draftPreview.lotSize
        );
        const label = `PREVIEW TP · +$${Math.abs(estP).toFixed(2)}`;
        const w = ctx.measureText(label).width + 14;
        ctx.fillStyle = 'rgba(6, 20, 14, 0.9)';
        drawRoundedRect(ctx, 12, Math.max(6, yTP - 11), w, 20, 4);
        ctx.fill();
        ctx.strokeStyle = '#22c55e';
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.fillText(label, 19, Math.max(6, yTP - 11) + 14);
      }

      if (ySL !== null) {
        ctx.strokeStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, ySL);
        ctx.lineTo(mapper.plotWidth, ySL);
        ctx.stroke();
        const estL = computeEstimatedPnL(
          draftPreview.symbol,
          draftPreview.direction,
          draftPreview.entryPrice,
          draftPreview.stopLoss,
          draftPreview.lotSize
        );
        const label = `PREVIEW SL · -$${Math.abs(estL).toFixed(2)}`;
        const w = ctx.measureText(label).width + 14;
        ctx.fillStyle = 'rgba(24, 8, 12, 0.9)';
        drawRoundedRect(ctx, 12, Math.min(mapper.plotHeight - 24, ySL - 10), w, 20, 4);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.stroke();
        ctx.fillStyle = '#f87171';
        ctx.fillText(label, 19, Math.min(mapper.plotHeight - 24, ySL - 10) + 14);
      }
      ctx.restore();
    }
  }

  // 2. Pending Demo Orders (subtle horizontal markers)
  for (const ord of pendingOrders) {
    const yTrig = mapper.priceToY(ord.triggerPrice);
    if (yTrig === null) continue;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = ord.direction === 'BUY' ? 'rgba(74, 222, 128, 0.7)' : 'rgba(248, 113, 113, 0.7)';
    ctx.beginPath();
    ctx.moveTo(0, yTrig);
    ctx.lineTo(mapper.plotWidth, yTrig);
    ctx.stroke();
    ctx.setLineDash([]);
    const lbl = `${ord.orderType.replace('_', ' ').toUpperCase()} ${ord.lotSize.toFixed(2)} @ ${ord.triggerPrice.toFixed(decimals)}`;
    const tw = ctx.measureText(lbl).width + 14;
    ctx.fillStyle = 'rgba(12, 20, 40, 0.92)';
    drawRoundedRect(ctx, 14, yTrig - 10, tw, 20, 4);
    ctx.fill();
    ctx.strokeStyle = ord.direction === 'BUY' ? '#22c55e' : '#ef4444';
    ctx.stroke();
    ctx.fillStyle = ord.direction === 'BUY' ? '#86efac' : '#fca5a5';
    ctx.fillText(lbl, 21, yTrig + 4);
    ctx.restore();
  }

  // 3. Active Open Live Positions (TradingView-style Entry + TP + SL Bracket Lines)
  const layouts = computeLayouts(ctx, positions, mapper, decimals, liveBid, liveAsk, override);

  for (const layout of layouts) {
    const {
      pos,
      yEntry,
      ySL,
      yTP,
      entryBox,
      closeBox,
      tpPullBox,
      slPullBox,
      tpBarBox,
      tpClearBox,
      slBarBox,
      slClearBox,
    } = layout;
    const isSelected = selectedPositionId === pos.id;

    // Subtle shaded TP & SL zones across the chart
    if (yEntry !== null && yTP !== null) {
      const top = Math.min(yEntry, yTP);
      const h = Math.abs(yTP - yEntry);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.065)';
      ctx.fillRect(0, top, mapper.plotWidth, h);
    }
    if (yEntry !== null && ySL !== null) {
      const top = Math.min(yEntry, ySL);
      const h = Math.abs(ySL - yEntry);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.065)';
      ctx.fillRect(0, top, mapper.plotWidth, h);
    }

    // ─── TP Line (Green) ───
    if (yTP !== null && tpBarBox && pos.takeProfit > 0) {
      ctx.save();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = isSelected ? 1.8 : 1.35;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, yTP);
      ctx.lineTo(mapper.plotWidth, yTP);
      ctx.stroke();
      ctx.setLineDash([]);

      const estTp = computeEstimatedPnL(
        pos.symbol,
        pos.direction,
        pos.entryPrice,
        pos.takeProfit,
        pos.lotSize
      );
      const rr =
        pos.stopLoss > 0 && Math.abs(pos.entryPrice - pos.stopLoss) > 0
          ? Math.abs(pos.takeProfit - pos.entryPrice) / Math.abs(pos.entryPrice - pos.stopLoss)
          : null;
      const tpSign = estTp >= 0 ? '+$' : '-$';
      const tpBody = `${tpSign}${Math.abs(estTp).toFixed(2)} · ${pos.takeProfit.toFixed(decimals)}${
        rr ? ` · 1:${rr.toFixed(1)}` : ''
      }`;

      // Pill background
      drawRoundedRect(ctx, tpBarBox.x, tpBarBox.y, tpBarBox.w, tpBarBox.h, 4);
      ctx.fillStyle = 'rgba(6, 22, 14, 0.96)';
      ctx.fill();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Left TP badge
      drawRoundedRect(ctx, tpBarBox.x, tpBarBox.y, 28, tpBarBox.h, 4);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('TP', tpBarBox.x + 8, tpBarBox.y + 14);

      // Profit & Price readout
      ctx.fillStyle = '#4ade80';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(tpBody, tpBarBox.x + 34, tpBarBox.y + 14.5);

      if (tpClearBox) {
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
        ctx.beginPath();
        ctx.moveTo(tpClearBox.x, tpBarBox.y + 3);
        ctx.lineTo(tpClearBox.x, tpBarBox.y + tpBarBox.h - 3);
        ctx.stroke();
        ctx.fillStyle = '#86efac';
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('×', tpClearBox.x + 6, tpClearBox.y + 14.5);
      }

      // Drag indicator on left edge of line
      ctx.fillStyle = 'rgba(22, 163, 74, 0.9)';
      drawRoundedRect(ctx, 8, tpBarBox.y + 1, 46, 18, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('↕ TP', 16, tpBarBox.y + 13.5);
      ctx.restore();
    }

    // ─── SL Line (Red) ───
    if (ySL !== null && slBarBox && pos.stopLoss > 0) {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = isSelected ? 1.8 : 1.35;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, ySL);
      ctx.lineTo(mapper.plotWidth, ySL);
      ctx.stroke();
      ctx.setLineDash([]);

      const estSl = computeEstimatedPnL(
        pos.symbol,
        pos.direction,
        pos.entryPrice,
        pos.stopLoss,
        pos.lotSize
      );
      const slSign = estSl <= 0 ? '-$' : '+$';
      const slBody = `${slSign}${Math.abs(estSl).toFixed(2)} · ${pos.stopLoss.toFixed(decimals)}`;

      drawRoundedRect(ctx, slBarBox.x, slBarBox.y, slBarBox.w, slBarBox.h, 4);
      ctx.fillStyle = 'rgba(28, 8, 12, 0.96)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      drawRoundedRect(ctx, slBarBox.x, slBarBox.y, 28, slBarBox.h, 4);
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('SL', slBarBox.x + 8, slBarBox.y + 14);

      ctx.fillStyle = '#fca5a5';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(slBody, slBarBox.x + 34, slBarBox.y + 14.5);

      if (slClearBox) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.moveTo(slClearBox.x, slBarBox.y + 3);
        ctx.lineTo(slClearBox.x, slBarBox.y + slBarBox.h - 3);
        ctx.stroke();
        ctx.fillStyle = '#fca5a5';
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('×', slClearBox.x + 6, slClearBox.y + 14.5);
      }

      ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
      drawRoundedRect(ctx, 8, slBarBox.y + 1, 46, 18, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('↕ SL', 16, slBarBox.y + 13.5);
      ctx.restore();
    }

    // ─── Entry Line (Middle: Side + Lot | Live Dollar P&L | TP | SL | Close) ───
    if (yEntry !== null && entryBox && closeBox && tpPullBox && slPullBox) {
      ctx.save();
      const entryLineColor = pos.direction === 'BUY' ? '#38bdf8' : '#facc15';
      ctx.strokeStyle = entryLineColor;
      ctx.lineWidth = isSelected ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(0, yEntry);
      ctx.lineTo(mapper.plotWidth, yEntry);
      ctx.stroke();

      const exitRef = pos.direction === 'BUY' ? liveBid : liveAsk;
      const livePnL = computeLivePnL(pos, exitRef);
      const isProfit = livePnL >= 0;
      const pnlText = `${isProfit ? '+$' : '-$'}${Math.abs(livePnL).toFixed(2)}`;
      const sideText = `${pos.direction} ${pos.lotSize.toFixed(2)}`;
      const sideW = Math.ceil(ctx.measureText(sideText).width) + 14;
      const pnlW = Math.ceil(ctx.measureText(pnlText).width) + 14;

      // Full capsule background
      drawRoundedRect(ctx, entryBox.x, entryBox.y, entryBox.w, entryBox.h, 4);
      ctx.fillStyle = '#070d1c';
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#facc15' : entryLineColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Side + Lot left pill
      drawRoundedRect(ctx, entryBox.x, entryBox.y, sideW, entryBox.h, 4);
      ctx.fillStyle = pos.direction === 'BUY' ? '#16a34a' : '#dc2626';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(sideText, entryBox.x + 7, entryBox.y + 15);

      // Middle Live Dollar Fluctuation P&L box
      ctx.fillStyle = isProfit ? 'rgba(22, 163, 74, 0.22)' : 'rgba(220, 38, 38, 0.22)';
      ctx.fillRect(entryBox.x + sideW, entryBox.y + 1, pnlW, entryBox.h - 2);
      ctx.fillStyle = isProfit ? '#4ade80' : '#f87171';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(pnlText, entryBox.x + sideW + 7, entryBox.y + 15.5);

      // Quick TP & SL pull buttons inside Entry bar
      ctx.strokeStyle = '#1b294a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tpPullBox.x, entryBox.y + 3);
      ctx.lineTo(tpPullBox.x, entryBox.y + entryBox.h - 3);
      ctx.moveTo(slPullBox.x, entryBox.y + 3);
      ctx.lineTo(slPullBox.x, entryBox.y + entryBox.h - 3);
      ctx.moveTo(closeBox.x, entryBox.y + 3);
      ctx.lineTo(closeBox.x, entryBox.y + entryBox.h - 3);
      ctx.stroke();

      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = pos.takeProfit > 0 ? '#4ade80' : '#94a3b8';
      ctx.fillText('TP', tpPullBox.x + 5, tpPullBox.y + 15);

      ctx.fillStyle = pos.stopLoss > 0 ? '#f87171' : '#94a3b8';
      ctx.fillText('SL', slPullBox.x + 5, slPullBox.y + 15);

      // Close × button
      ctx.fillStyle = '#f87171';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('×', closeBox.x + 7, closeBox.y + 16);

      // Left Entry price tag for instant clarity
      const entryTag = `ENTRY ${pos.entryPrice.toFixed(decimals)}`;
      const etw = ctx.measureText(entryTag).width + 12;
      ctx.fillStyle = 'rgba(7, 13, 28, 0.94)';
      drawRoundedRect(ctx, 8, entryBox.y + 1, etw, 20, 3);
      ctx.fill();
      ctx.strokeStyle = entryLineColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(entryTag, 14, entryBox.y + 14.5);

      ctx.restore();
    }
  }

  ctx.restore();
}
