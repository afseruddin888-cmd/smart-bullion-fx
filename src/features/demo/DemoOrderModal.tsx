import React, {useEffect, useMemo, useState} from 'react';
import {AlertCircle, ShieldCheck, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {DataSourceType, DemoOrderType} from '../../types/market';
import {
  computeEstimatedPnL,
  computeRequiredMargin,
  getDirectionForOrderType,
} from './demoMath';

export interface SubmittedDemoOrder {
  symbol: string;
  orderType: DemoOrderType;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
  riskPercent: number;
  estimatedProfit: number;
  estimatedLoss: number;
  requiredMargin: number;
  riskReward: number;
  dataSource: DataSourceType;
  drawOnChart: boolean;
}

export interface DemoOrderPrefill {
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  lotSize?: number;
}

interface DemoOrderModalProps {
  isOpen: boolean;
  initialDirection: 'BUY' | 'SELL';
  prefill?: DemoOrderPrefill | null;
  symbol: string;
  bid: number;
  ask: number;
  decimals: number;
  dataSource: DataSourceType;
  balance: number;
  freeMargin: number;
  onClose: () => void;
  onConfirmOrder: (order: SubmittedDemoOrder) => void;
  t: TranslationDictionary;
}

const LOT_PRESETS = [0.01, 0.05, 0.1, 0.25, 0.5, 1.0];

export const DemoOrderModal: React.FC<DemoOrderModalProps> = ({
  isOpen,
  initialDirection,
  prefill,
  symbol,
  bid,
  ask,
  decimals,
  dataSource,
  balance,
  freeMargin,
  onClose,
  onConfirmOrder,
  t,
}) => {
  const [orderType, setOrderType] = useState<DemoOrderType>('market');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>(initialDirection);
  const [triggerPrice, setTriggerPrice] = useState<number>(initialDirection === 'BUY' ? ask : bid);
  const [lotSize, setLotSize] = useState<number>(0.1);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);
  const [drawOnChart, setDrawOnChart] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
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
    setLotSize(prefill?.lotSize ?? 0.1);
    setDrawOnChart(!prefill);
    setValidationError(null);
  }, [isOpen, initialDirection, prefill, symbol]);

  useEffect(() => {
    if (!isOpen) return;
    if (orderType === 'market') {
      const liveEntry = direction === 'BUY' ? ask : bid;
      setTriggerPrice(Number(liveEntry.toFixed(decimals)));
    }
  }, [isOpen, orderType, direction, bid, ask, decimals]);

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

  if (!isOpen) return null;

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
      setValidationError(`Buy Limit price must be below Ask (${ask.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'sell_limit' && triggerPrice <= bid) {
      setValidationError(`Sell Limit price must be above Bid (${bid.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'buy_stop' && triggerPrice <= ask) {
      setValidationError(`Buy Stop price must be above Ask (${ask.toFixed(decimals)}).`);
      return;
    }
    if (orderType === 'sell_stop' && triggerPrice >= bid) {
      setValidationError(`Sell Stop price must be below Bid (${bid.toFixed(decimals)}).`);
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
      drawOnChart,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between bg-[#040711]">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-sm font-bold text-slate-100">
              {t.demo.orderPanel.title} Â· {symbol}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16a34a]/15 border border-[#16a34a]/40 text-[10px] font-bold text-[#4ade80]">
              <ShieldCheck className="w-3 h-3" />
              {t.demo.badge}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* BUY / SELL Direction Switch + Live Bid/Ask */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDirection('SELL');
                if (orderType === 'buy_limit') setOrderType('sell_limit');
                if (orderType === 'buy_stop') setOrderType('sell_stop');
              }}
              className={`p-3 rounded-md border text-left transition-all cursor-pointer ${
                effectiveDirection === 'SELL'
                  ? 'bg-[#dc2626]/20 border-[#dc2626] text-white'
                  : 'bg-[#040711] border-[#1b294a] text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#f87171]">
                SELL (Bid)
              </div>
              <div className="font-mono text-base font-bold tabular-nums mt-0.5">
                {bid.toFixed(decimals)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDirection('BUY');
                if (orderType === 'sell_limit') setOrderType('buy_limit');
                if (orderType === 'sell_stop') setOrderType('buy_stop');
              }}
              className={`p-3 rounded-md border text-left transition-all cursor-pointer ${
                effectiveDirection === 'BUY'
                  ? 'bg-[#16a34a]/20 border-[#16a34a] text-white'
                  : 'bg-[#040711] border-[#1b294a] text-slate-400 hover:border-slate-500'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#4ade80]">
                BUY (Ask)
              </div>
              <div className="font-mono text-base font-bold tabular-nums mt-0.5">
                {ask.toFixed(decimals)}
              </div>
            </button>
          </div>

          {/* Order Type + Entry / Trigger Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="block text-[11px] text-slate-400">
                {t.demo.orderPanel.orderType}
              </span>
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
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#1b294a] text-slate-100"
              >
                <option value="market">{t.demo.orderPanel.marketOrder}</option>
                <option value="buy_limit">{t.demo.orderPanel.buyLimit}</option>
                <option value="sell_limit">{t.demo.orderPanel.sellLimit}</option>
                <option value="buy_stop">{t.demo.orderPanel.buyStop}</option>
                <option value="sell_stop">{t.demo.orderPanel.sellStop}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] text-slate-400">
                {t.demo.orderPanel.triggerPrice}
              </span>
              <input
                type="number"
                step="any"
                disabled={orderType === 'market'}
                value={effectiveEntry}
                onChange={(e) => setTriggerPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#1b294a] font-mono text-slate-100 tabular-nums disabled:opacity-60"
              />
            </label>
          </div>

          {/* Lot Size + Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">{t.chart.lotSize}</span>
              <span className="text-[11px] font-mono text-slate-400">
                {t.demo.freeMargin}:{' '}
                <span className="text-slate-200">${freeMargin.toLocaleString()}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0.01}
                max={50}
                step={0.01}
                value={lotSize}
                onChange={(e) => setLotSize(Math.max(0.01, Number(e.target.value)))}
                className="w-24 px-3 py-1.5 rounded bg-[#040711] border border-[#1b294a] font-mono text-slate-100 tabular-nums"
              />
              <div className="flex flex-wrap gap-1">
                {LOT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLotSize(preset)}
                    className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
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
          </div>

          {/* Stop Loss & Take Profit */}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="block text-[11px] text-[#fca5a5]">{t.chart.stopLoss}</span>
              <input
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(Number(e.target.value))}
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#dc2626]/50 font-mono text-[#fca5a5] tabular-nums"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] text-[#86efac]">{t.chart.takeProfit}</span>
              <input
                type="number"
                step="any"
                value={takeProfit}
                onChange={(e) => setTakeProfit(Number(e.target.value))}
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#16a34a]/50 font-mono text-[#86efac] tabular-nums"
              />
            </label>
          </div>

          {/* Pre-Trade Risk / Reward & Margin Summary Box */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-md bg-[#040711] border border-[#1b294a]">
            <div>
              <div className="text-[10px] text-slate-400">{t.demo.orderPanel.riskPercent}</div>
              <div className="font-mono font-semibold text-[#fca5a5] tabular-nums">
                {riskPercent}%
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{t.demo.orderPanel.estLoss}</div>
              <div className="font-mono font-semibold text-[#f87171] tabular-nums">
                -${estLoss.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{t.demo.orderPanel.estProfit}</div>
              <div className="font-mono font-semibold text-[#4ade80] tabular-nums">
                +${estProfit.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{t.chart.riskReward}</div>
              <div className="font-mono font-semibold text-[#f3c64f] tabular-nums">
                1:{riskReward.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{t.demo.orderPanel.requiredMargin}</div>
              <div
                className={`font-mono font-semibold tabular-nums ${
                  requiredMargin > freeMargin ? 'text-[#f87171]' : 'text-slate-100'
                }`}
              >
                ${requiredMargin.toFixed(2)}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={drawOnChart}
              onChange={(e) => setDrawOnChart(e.target.checked)}
              className="accent-[#d4af37]"
            />
            <span>{t.demo.orderPanel.drawOnChart}</span>
          </label>

          {validationError && (
            <div className="flex items-center gap-2 px-3 py-2 rounded bg-[#dc2626]/15 border border-[#dc2626]/50 text-[#fca5a5]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#1b294a]">
            <span className="text-[11px] text-slate-400">
              {dataSource === 'real' ? t.common.realMarketData : dataSource === 'indicative' ? 'Indicative · OTC' : t.common.simulatedFeed}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded border border-[#1b294a] text-slate-300 hover:text-white cursor-pointer"
              >
                {t.common.close}
              </button>
              <button
                type="submit"
                className={`px-4 py-2 rounded font-semibold cursor-pointer transition-colors ${
                  effectiveDirection === 'BUY'
                    ? 'bg-[#16a34a] hover:bg-[#15803d] text-white'
                    : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white'
                }`}
              >
                {t.demo.orderPanel.confirmOrder}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

