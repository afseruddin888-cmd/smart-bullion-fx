import React, {useEffect, useMemo, useState} from 'react';
import {AlertCircle, Minus, Plus, ShieldCheck, SlidersHorizontal, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  DataSourceType,
  DemoOrderType,
  PendingDemoOrder,
  VirtualDemoPosition,
} from '../../types/market';
import type {OrderDraftPreview} from '../../chart/livePositionOverlay';
import type {DemoOrderPrefill, SubmittedDemoOrder} from './DemoOrderModal';
import {
  computeEstimatedPnL,
  computeLivePnL,
  computeRequiredMargin,
  getDirectionForOrderType,
} from './demoMath';

export type PanelWidthPreset = 'compact' | 'normal' | 'wide';

interface SideOrderPanelProps {
  symbol: string;
  bid: number;
  ask: number;
  decimals: number;
  dataSource: DataSourceType;
  balance: number;
  freeMargin: number;
  initialDirection: 'BUY' | 'SELL';
  prefill?: DemoOrderPrefill | null;
  openPositions: VirtualDemoPosition[];
  pendingOrders: PendingDemoOrder[];
  selectedPositionId: string | null;
  panelWidth: number;
  onSetPanelWidthPreset: (preset: PanelWidthPreset) => void;
  onConfirmOrder: (order: SubmittedDemoOrder) => void;
  onModifySlTp: (id: string, stopLoss: number, takeProfit: number) => void;
  onModifyLotSize: (id: string, lotSize: number) => void;
  onClosePosition: (id: string, exitPrice: number) => void;
  onCancelPendingOrder: (id: string) => void;
  onSelectPosition: (id: string | null) => void;
  onDraftChange: (draft: OrderDraftPreview | null) => void;
  t: TranslationDictionary;
}

const LOT_PRESETS = [0.01, 0.05, 0.1, 0.25, 0.5, 1.0];

export const SideOrderPanel: React.FC<SideOrderPanelProps> = ({
  symbol,
  bid,
  ask,
  decimals,
  dataSource,
  balance,
  freeMargin,
  initialDirection,
  prefill,
  openPositions,
  pendingOrders,
  selectedPositionId,
  panelWidth,
  onSetPanelWidthPreset,
  onConfirmOrder,
  onModifySlTp,
  onModifyLotSize,
  onClosePosition,
  onCancelPendingOrder,
  onSelectPosition,
  onDraftChange,
  t,
}) => {
  const [orderType, setOrderType] = useState<DemoOrderType>('market');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>(initialDirection);
  const [triggerPrice, setTriggerPrice] = useState<number>(initialDirection === 'BUY' ? ask : bid);
  const [lotSize, setLotSize] = useState<number>(0.1);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);
  const [showPreviewOnChart, setShowPreviewOnChart] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setOrderType('market');
    setDirection(initialDirection);
    const liveRef = initialDirection === 'BUY' ? ask : bid;
    const refPrice = prefill?.entryPrice ?? liveRef;
    const step = Math.max(refPrice * 0.004, Math.pow(10, -decimals) * 15);
    setTriggerPrice(Number(refPrice.toFixed(decimals)));
    setStopLoss(
      prefill?.stopLoss !== undefined
        ? Number(prefill.stopLoss.toFixed(decimals))
        : Number((initialDirection === 'BUY' ? refPrice - step : refPrice + step).toFixed(decimals))
    );
    setTakeProfit(
      prefill?.takeProfit !== undefined
        ? Number(prefill.takeProfit.toFixed(decimals))
        : Number((initialDirection === 'BUY' ? refPrice + step * 2 : refPrice - step * 2).toFixed(decimals))
    );
    if (prefill?.lotSize !== undefined) {
      setLotSize(prefill.lotSize);
    }
    setValidationError(null);
  }, [initialDirection, prefill, symbol]);

  useEffect(() => {
    if (orderType === 'market') {
      const liveEntry = direction === 'BUY' ? ask : bid;
      setTriggerPrice(Number(liveEntry.toFixed(decimals)));
    }
  }, [orderType, direction, bid, ask, decimals]);

  const effectiveDirection = getDirectionForOrderType(orderType, direction);
  const effectiveEntry =
    orderType === 'market' ? (effectiveDirection === 'BUY' ? ask : bid) : triggerPrice;

  const estProfit = useMemo(
    () =>
      Math.max(
        0,
        computeEstimatedPnL(symbol, effectiveDirection, effectiveEntry, takeProfit, lotSize)
      ),
    [symbol, effectiveDirection, effectiveEntry, takeProfit, lotSize]
  );

  const estLoss = useMemo(
    () =>
      Math.abs(
        Math.min(
          0,
          computeEstimatedPnL(symbol, effectiveDirection, effectiveEntry, stopLoss, lotSize)
        )
      ),
    [symbol, effectiveDirection, effectiveEntry, stopLoss, lotSize]
  );

  const riskPercent = balance > 0 ? Number(((estLoss / balance) * 100).toFixed(2)) : 0;
  const requiredMargin = useMemo(
    () => computeRequiredMargin(symbol, lotSize, effectiveEntry),
    [symbol, lotSize, effectiveEntry]
  );

  const riskReward = useMemo(() => {
    const risk = Math.abs(effectiveEntry - stopLoss);
    const reward = Math.abs(takeProfit - effectiveEntry);
    if (risk <= 0) return 0;
    return Number((reward / risk).toFixed(2));
  }, [effectiveEntry, stopLoss, takeProfit]);

  useEffect(() => {
    if (!showPreviewOnChart || effectiveEntry <= 0) {
      onDraftChange(null);
      return;
    }
    onDraftChange({
      active: true,
      symbol,
      direction: effectiveDirection,
      entryPrice: effectiveEntry,
      stopLoss,
      takeProfit,
      lotSize,
    });
    return () => onDraftChange(null);
  }, [
    showPreviewOnChart,
    symbol,
    effectiveDirection,
    effectiveEntry,
    stopLoss,
    takeProfit,
    lotSize,
    onDraftChange,
  ]);

  const handleDirectionSwitch = (nextDir: 'BUY' | 'SELL') => {
    setDirection(nextDir);
    if (nextDir === 'SELL') {
      if (orderType === 'buy_limit') setOrderType('sell_limit');
      if (orderType === 'buy_stop') setOrderType('sell_stop');
    } else {
      if (orderType === 'sell_limit') setOrderType('buy_limit');
      if (orderType === 'sell_stop') setOrderType('buy_stop');
    }
    const liveRef = nextDir === 'BUY' ? ask : bid;
    const step = Math.max(liveRef * 0.004, Math.pow(10, -decimals) * 15);
    setStopLoss(Number((nextDir === 'BUY' ? liveRef - step : liveRef + step).toFixed(decimals)));
    setTakeProfit(Number((nextDir === 'BUY' ? liveRef + step * 2 : liveRef - step * 2).toFixed(decimals)));
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!Number.isFinite(lotSize) || lotSize <= 0) {
      setValidationError('Lot size must be greater than 0.');
      return;
    }

    if (requiredMargin > freeMargin) {
      setValidationError(t.demo.orderPanel.insufficientMargin);
      return;
    }

    if (orderType === 'buy_limit' && triggerPrice >= ask) {
      setValidationError(`Buy Limit must be below Ask (${ask.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'sell_limit' && triggerPrice <= bid) {
      setValidationError(`Sell Limit must be above Bid (${bid.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'buy_stop' && triggerPrice <= ask) {
      setValidationError(`Buy Stop must be above Ask (${ask.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'sell_stop' && triggerPrice >= bid) {
      setValidationError(`Sell Stop must be below Bid (${bid.toFixed(decimals)}).`);
      return;
    }

    onConfirmOrder({
      symbol,
      orderType,
      direction: effectiveDirection,
      entryPrice: Number(effectiveEntry.toFixed(decimals)),
      stopLoss: Number(stopLoss.toFixed(decimals)),
      takeProfit: Number(takeProfit.toFixed(decimals)),
      lotSize: Number(lotSize.toFixed(2)),
      riskPercent,
      estimatedProfit: estProfit,
      estimatedLoss: estLoss,
      requiredMargin,
      riskReward,
      dataSource,
      drawOnChart: false,
    });
  };

  const activeSizePreset: PanelWidthPreset =
    panelWidth <= 285 ? 'compact' : panelWidth >= 380 ? 'wide' : 'normal';

  const symbolPositions = openPositions.filter((p) => p.status === 'open' && p.symbol === symbol);
  const symbolPending = pendingOrders.filter((o) => o.symbol === symbol);

  return (
    <div className="flex flex-col text-xs divide-y divide-[#1b294a]">
      {/* Header + Resizable S / M / L Presets */}
      <div className="px-3 py-2.5 bg-[#040711]/70 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#f3c64f] shrink-0" />
            <span className="font-display font-bold text-slate-100 truncate">
              {t.demo.orderPanel.title} · {symbol}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-[#4ade80] mt-0.5">
            <ShieldCheck className="w-3 h-3" />
            <span>{t.demo.badge}</span>
          </div>
        </div>

        {/* S / M / L Panel Width Resizer */}
        <div className="hidden lg:flex items-center gap-0.5 bg-[#040711] border border-[#1b294a] rounded p-0.5 shrink-0">
          {(
            [
              ['compact', 'S'],
              ['normal', 'M'],
              ['wide', 'L'],
            ] as Array<[PanelWidthPreset, string]>
          ).map(([preset, lbl]) => (
            <button
              key={preset}
              type="button"
              onClick={() => onSetPanelWidthPreset(preset)}
              title={`${t.demo.orderPanel.panelSize}: ${lbl}`}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                activeSizePreset === preset
                  ? 'bg-[#d4af37] text-[#040711]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Order Form */}
      <form onSubmit={handleSubmit} className="p-3 space-y-3">
        {/* SELL / BUY Switch */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleDirectionSwitch('SELL')}
            className={`px-2.5 py-2 rounded border text-left transition-colors cursor-pointer ${
              effectiveDirection === 'SELL'
                ? 'bg-[#dc2626]/20 border-[#dc2626] text-white'
                : 'bg-[#040711] border-[#1b294a] text-slate-400 hover:border-slate-500'
            }`}
          >
            <div className="text-[10px] font-bold text-[#f87171]">SELL (Bid)</div>
            <div className="font-mono text-sm font-bold tabular-nums">{bid.toFixed(decimals)}</div>
          </button>

          <button
            type="button"
            onClick={() => handleDirectionSwitch('BUY')}
            className={`px-2.5 py-2 rounded border text-left transition-colors cursor-pointer ${
              effectiveDirection === 'BUY'
                ? 'bg-[#16a34a]/20 border-[#16a34a] text-white'
                : 'bg-[#040711] border-[#1b294a] text-slate-400 hover:border-slate-500'
            }`}
          >
            <div className="text-[10px] font-bold text-[#4ade80]">BUY (Ask)</div>
            <div className="font-mono text-sm font-bold tabular-nums">{ask.toFixed(decimals)}</div>
          </button>
        </div>

        {/* Order Type + Entry Price */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block text-[10px] text-slate-400">{t.demo.orderPanel.orderType}</span>
            <select
              value={orderType}
              onChange={(e) => {
                const next = e.target.value as DemoOrderType;
                setOrderType(next);
                const dir = getDirectionForOrderType(next, direction);
                setDirection(dir);
                const step = Math.max(bid * 0.003, Math.pow(10, -decimals) * 10);
                if (next === 'buy_limit') setTriggerPrice(Number((ask - step).toFixed(decimals)));
                else if (next === 'sell_limit')
                  setTriggerPrice(Number((bid + step).toFixed(decimals)));
                else if (next === 'buy_stop')
                  setTriggerPrice(Number((ask + step).toFixed(decimals)));
                else if (next === 'sell_stop')
                  setTriggerPrice(Number((bid - step).toFixed(decimals)));
              }}
              className="w-full px-2 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-100 text-[11px]"
            >
              <option value="market">{t.demo.orderPanel.marketOrder}</option>
              <option value="buy_limit">{t.demo.orderPanel.buyLimit}</option>
              <option value="sell_limit">{t.demo.orderPanel.sellLimit}</option>
              <option value="buy_stop">{t.demo.orderPanel.buyStop}</option>
              <option value="sell_stop">{t.demo.orderPanel.sellStop}</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block text-[10px] text-slate-400">
              {t.demo.orderPanel.triggerPrice}
            </span>
            <input
              type="number"
              step="any"
              disabled={orderType === 'market'}
              value={effectiveEntry}
              onChange={(e) => setTriggerPrice(Number(e.target.value))}
              className="w-full px-2 py-1.5 rounded bg-[#040711] border border-[#1b294a] font-mono text-slate-100 text-[11px] tabular-nums disabled:opacity-60"
            />
          </label>
        </div>

        {/* Lot Size Stepper + Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>{t.chart.lotSize}</span>
            <span className="font-mono">
              {t.demo.freeMargin}:{' '}
              <span className="text-slate-200">${freeMargin.toLocaleString()}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLotSize((v) => Math.max(0.01, Number((v - 0.01).toFixed(2))))}
              className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
              aria-label="Decrease lot"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={0.01}
              max={50}
              step={0.01}
              value={lotSize}
              onChange={(e) => setLotSize(Math.max(0.01, Number(e.target.value)))}
              className="flex-1 min-w-0 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] font-mono text-center text-slate-100 tabular-nums"
            />
            <button
              type="button"
              onClick={() => setLotSize((v) => Math.min(50, Number((v + 0.01).toFixed(2))))}
              className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
              aria-label="Increase lot"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {LOT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLotSize(preset)}
                className={`py-1 rounded text-[10px] font-mono border cursor-pointer ${
                  lotSize === preset
                    ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-bold'
                    : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:border-[#d4af37]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* SL & TP */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="flex items-center justify-between text-[10px] text-[#fca5a5]">
              <span>SL</span>
              <span className="font-mono">-${estLoss.toFixed(2)}</span>
            </span>
            <input
              type="number"
              step="any"
              value={stopLoss}
              onChange={(e) => setStopLoss(Number(e.target.value))}
              className="w-full px-2 py-1.5 rounded bg-[#040711] border border-[#dc2626]/50 font-mono text-[#fca5a5] text-[11px] tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="flex items-center justify-between text-[10px] text-[#86efac]">
              <span>TP</span>
              <span className="font-mono">+${estProfit.toFixed(2)}</span>
            </span>
            <input
              type="number"
              step="any"
              value={takeProfit}
              onChange={(e) => setTakeProfit(Number(e.target.value))}
              className="w-full px-2 py-1.5 rounded bg-[#040711] border border-[#16a34a]/50 font-mono text-[#86efac] text-[11px] tabular-nums"
            />
          </label>
        </div>

        {/* Compact Risk Summary */}
        <div className="grid grid-cols-3 gap-1.5 p-2 rounded bg-[#040711] border border-[#1b294a] text-[10px]">
          <div>
            <div className="text-slate-400">R:R</div>
            <div className="font-mono font-bold text-[#f3c64f]">1:{riskReward.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-slate-400">{t.demo.orderPanel.riskPercent}</div>
            <div className="font-mono font-bold text-[#fca5a5]">{riskPercent}%</div>
          </div>
          <div>
            <div className="text-slate-400">Margin</div>
            <div
              className={`font-mono font-bold ${
                requiredMargin > freeMargin ? 'text-[#f87171]' : 'text-slate-200'
              }`}
            >
              ${requiredMargin.toFixed(2)}
            </div>
          </div>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showPreviewOnChart}
            onChange={(e) => setShowPreviewOnChart(e.target.checked)}
            className="accent-[#d4af37]"
          />
          <span>{t.demo.orderPanel.drawOnChart}</span>
        </label>

        {validationError && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#dc2626]/15 border border-[#dc2626]/50 text-[#fca5a5] text-[11px]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <button
          type="submit"
          className={`w-full py-2 rounded font-semibold cursor-pointer transition-colors ${
            effectiveDirection === 'BUY'
              ? 'bg-[#16a34a] hover:bg-[#15803d] text-white'
              : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white'
          }`}
        >
          {effectiveDirection === 'BUY' ? 'BUY' : 'SELL'} {symbol} · {lotSize.toFixed(2)} Lot
        </button>
      </form>

      {/* Active Open Live Positions on Current Symbol */}
      <div className="p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-slate-200">
            {t.demo.orderPanel.activePositions} ({symbolPositions.length})
          </span>
          <span className="text-[10px] text-slate-400">{t.demo.orderPanel.dragSlTpHint}</span>
        </div>

        {symbolPositions.length === 0 ? (
          <p className="text-[11px] text-slate-500">{t.demo.noPositions}</p>
        ) : (
          <div className="space-y-2">
            {symbolPositions.map((pos) => {
              const exitRef = pos.direction === 'BUY' ? bid : ask;
              const pnl = computeLivePnL(pos, exitRef);
              const estLossSl =
                pos.stopLoss > 0
                  ? computeEstimatedPnL(pos.symbol, pos.direction, pos.entryPrice, pos.stopLoss, pos.lotSize)
                  : 0;
              const estProfitTp =
                pos.takeProfit > 0
                  ? computeEstimatedPnL(pos.symbol, pos.direction, pos.entryPrice, pos.takeProfit, pos.lotSize)
                  : 0;
              const isSelected = selectedPositionId === pos.id;

              return (
                <div
                  key={pos.id}
                  onClick={() => onSelectPosition(pos.id)}
                  className={`p-2.5 rounded border space-y-2 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#111c36]/80 border-[#d4af37]'
                      : 'bg-[#040711] border-[#1b294a] hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          pos.direction === 'BUY'
                            ? 'bg-[#16a34a] text-white'
                            : 'bg-[#dc2626] text-white'
                        }`}
                      >
                        {pos.direction}
                      </span>
                      <span className="font-mono font-semibold text-slate-200">
                        @ {pos.entryPrice.toFixed(decimals)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          pnl >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]'
                        }`}
                      >
                        {pnl >= 0 ? '+$' : '-$'}
                        {Math.abs(pnl).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClosePosition(pos.id, exitRef);
                        }}
                        title={t.demo.orderPanel.closeNow}
                        className="p-1 rounded bg-[#dc2626]/20 text-[#f87171] hover:bg-[#dc2626] hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Resize Lot Size for Open Position */}
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-slate-400">{t.chart.lotSize}</span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          onModifyLotSize(pos.id, Math.max(0.01, Number((pos.lotSize - 0.01).toFixed(2))))
                        }
                        className="w-5 h-5 flex items-center justify-center rounded bg-[#070d1c] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="font-mono font-semibold text-slate-100 w-10 text-center tabular-nums">
                        {pos.lotSize.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onModifyLotSize(pos.id, Math.min(50, Number((pos.lotSize + 0.01).toFixed(2))))
                        }
                        className="w-5 h-5 flex items-center justify-center rounded bg-[#070d1c] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>

                  {/* Direct SL & TP numeric editing */}
                  <div className="grid grid-cols-2 gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <label className="space-y-0.5">
                      <span className="flex justify-between text-[9px] text-[#fca5a5]">
                        <span>SL</span>
                        <span className="font-mono">-${Math.abs(estLossSl).toFixed(2)}</span>
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={pos.stopLoss}
                        onChange={(e) =>
                          onModifySlTp(pos.id, Number(e.target.value), pos.takeProfit)
                        }
                        className="w-full px-1.5 py-1 rounded bg-[#070d1c] border border-[#dc2626]/40 font-mono text-[10px] text-[#fca5a5]"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="flex justify-between text-[9px] text-[#86efac]">
                        <span>TP</span>
                        <span className="font-mono">+${Math.abs(estProfitTp).toFixed(2)}</span>
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={pos.takeProfit}
                        onChange={(e) =>
                          onModifySlTp(pos.id, pos.stopLoss, Number(e.target.value))
                        }
                        className="w-full px-1.5 py-1 rounded bg-[#070d1c] border border-[#16a34a]/40 font-mono text-[10px] text-[#86efac]"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {symbolPending.length > 0 && (
          <div className="pt-2 border-t border-[#1b294a]/70 space-y-1.5">
            <div className="text-[10px] font-semibold text-slate-400">
              {t.demo.pendingOrders} ({symbolPending.length})
            </div>
            {symbolPending.map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between px-2 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-[10px]"
              >
                <span className="font-mono text-slate-200">
                  {ord.orderType.replace('_', ' ').toUpperCase()} {ord.lotSize.toFixed(2)} @{' '}
                  {ord.triggerPrice.toFixed(decimals)}
                </span>
                <button
                  type="button"
                  onClick={() => onCancelPendingOrder(ord.id)}
                  className="text-[#f87171] hover:underline cursor-pointer"
                >
                  {t.common.delete}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
