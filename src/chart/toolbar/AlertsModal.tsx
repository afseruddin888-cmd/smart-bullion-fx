import React, {useMemo, useState} from 'react';
import {Bell, Plus, Trash2, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {AlertCondition, ChartAlert, ChartDrawing} from '../../types/market';

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string;
  currentPrice: number;
  decimals: number;
  drawings: ChartDrawing[];
  alerts: ChartAlert[];
  onCreateAlert: (alert: ChartAlert) => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  t: TranslationDictionary;
}

export const AlertsModal: React.FC<AlertsModalProps> = ({
  isOpen,
  onClose,
  symbol,
  currentPrice,
  decimals,
  drawings,
  alerts,
  onCreateAlert,
  onToggleAlert,
  onDeleteAlert,
  t,
}) => {
  const [tab, setTab] = useState<'create' | 'history'>('create');
  const [kind, setKind] = useState<'price' | 'indicator' | 'drawing'>('price');
  const [priceCondition, setPriceCondition] = useState<'price_above' | 'price_below'>('price_above');
  const [targetPrice, setTargetPrice] = useState<string>(() =>
    currentPrice ? currentPrice.toFixed(decimals) : '0'
  );
  const [indicatorCondition, setIndicatorCondition] = useState<
    'ema_bull_cross' | 'ema_bear_cross' | 'rsi_overbought' | 'rsi_oversold'
  >('ema_bull_cross');

  const drawingOptions = useMemo(() => {
    const list: Array<{id: string; label: string; price: number}> = [];
    for (const d of drawings) {
      if (d.symbol !== symbol) continue;
      if (d.type === 'hline') {
        list.push({
          id: d.id,
          label: `H-Line @ ${d.price.toFixed(decimals)}`,
          price: d.price,
        });
      } else if (d.type === 'buy_analysis' || d.type === 'sell_analysis') {
        list.push({
          id: `${d.id}-entry`,
          label: `${d.direction} Entry @ ${d.entryPrice.toFixed(decimals)}`,
          price: d.entryPrice,
        });
        list.push({
          id: `${d.id}-tp`,
          label: `${d.direction} TP @ ${d.takeProfit.toFixed(decimals)}`,
          price: d.takeProfit,
        });
      }
    }
    return list;
  }, [drawings, symbol, decimals]);

  const [selectedDrawingId, setSelectedDrawingId] = useState<string>('');

  const symbolAlerts = useMemo(
    () => alerts.filter((a) => a.symbol === symbol && !a.triggered),
    [alerts, symbol]
  );

  const triggeredHistory = useMemo(
    () => alerts.filter((a) => a.triggered),
    [alerts]
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kind === 'price') {
      const parsed = Number(targetPrice);
      if (!Number.isFinite(parsed) || parsed <= 0) return;
      onCreateAlert({
        id: `alert-${Date.now()}`,
        symbol,
        kind: 'price',
        condition: priceCondition,
        targetPrice: parsed,
        active: true,
        triggered: false,
        createdAt: Date.now(),
      });
    } else if (kind === 'indicator') {
      onCreateAlert({
        id: `alert-${Date.now()}`,
        symbol,
        kind: 'indicator',
        condition: indicatorCondition,
        active: true,
        triggered: false,
        createdAt: Date.now(),
      });
    } else if (kind === 'drawing') {
      const chosen =
        drawingOptions.find((o) => o.id === selectedDrawingId) ?? drawingOptions[0];
      if (!chosen) return;
      onCreateAlert({
        id: `alert-${Date.now()}`,
        symbol,
        kind: 'drawing',
        condition: 'drawing_cross',
        targetPrice: chosen.price,
        drawingId: chosen.id,
        drawingLabel: chosen.label,
        active: true,
        triggered: false,
        createdAt: Date.now(),
      });
    }
  };

  const describeCondition = (cond: AlertCondition, alert: ChartAlert): string => {
    switch (cond) {
      case 'price_above':
        return `${t.alertModal.conditionAbove} ${alert.targetPrice?.toFixed(decimals)}`;
      case 'price_below':
        return `${t.alertModal.conditionBelow} ${alert.targetPrice?.toFixed(decimals)}`;
      case 'ema_bull_cross':
        return t.alertModal.conditionEmaBull;
      case 'ema_bear_cross':
        return t.alertModal.conditionEmaBear;
      case 'rsi_overbought':
        return t.alertModal.conditionRsiOb;
      case 'rsi_oversold':
        return t.alertModal.conditionRsiOs;
      case 'drawing_cross':
        return `${t.alertModal.conditionDrawingCross}: ${alert.drawingLabel ?? ''}`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#f3c64f]" />
            <h3 className="font-display text-sm font-bold text-slate-100">
              {t.alertModal.title} · {symbol}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="px-5 py-2 border-b border-[#1b294a] flex gap-2 bg-[#040711]/60">
          <button
            onClick={() => setTab('create')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'create'
                ? 'bg-[#d4af37] text-[#040711] font-semibold'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.alertModal.createTab}
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'history'
                ? 'bg-[#d4af37] text-[#040711] font-semibold'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.alertModal.historyTab} ({triggeredHistory.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {tab === 'create' ? (
            <>
              <form
                onSubmit={handleSubmit}
                className="p-4 bg-[#040711] border border-[#1b294a] rounded-lg space-y-3"
              >
                <div className="flex gap-1.5">
                  {(
                    [
                      ['price', t.alertModal.kindPrice],
                      ['indicator', t.alertModal.kindIndicator],
                      ['drawing', t.alertModal.kindDrawing],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setKind(id)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded cursor-pointer ${
                        kind === id
                          ? 'bg-[#111c36] text-[#f3c64f] border border-[#d4af37]/50'
                          : 'bg-[#070d1c] text-slate-400 border border-[#1b294a]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {kind === 'price' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={priceCondition}
                      onChange={(e) =>
                        setPriceCondition(e.target.value as 'price_above' | 'price_below')
                      }
                      className="px-3 py-2 text-xs bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                    >
                      <option value="price_above">{t.alertModal.conditionAbove}</option>
                      <option value="price_below">{t.alertModal.conditionBelow}</option>
                    </select>
                    <input
                      type="number"
                      step="any"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      placeholder={t.alertModal.targetPrice}
                      className="px-3 py-2 text-xs font-mono tabular-nums bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                    />
                  </div>
                )}

                {kind === 'indicator' && (
                  <select
                    value={indicatorCondition}
                    onChange={(e) =>
                      setIndicatorCondition(
                        e.target.value as
                          | 'ema_bull_cross'
                          | 'ema_bear_cross'
                          | 'rsi_overbought'
                          | 'rsi_oversold'
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                  >
                    <option value="ema_bull_cross">{t.alertModal.conditionEmaBull}</option>
                    <option value="ema_bear_cross">{t.alertModal.conditionEmaBear}</option>
                    <option value="rsi_overbought">{t.alertModal.conditionRsiOb}</option>
                    <option value="rsi_oversold">{t.alertModal.conditionRsiOs}</option>
                  </select>
                )}

                {kind === 'drawing' && (
                  <div>
                    {drawingOptions.length === 0 ? (
                      <p className="text-xs text-slate-400">{t.alertModal.noDrawingsAvailable}</p>
                    ) : (
                      <select
                        value={selectedDrawingId || drawingOptions[0].id}
                        onChange={(e) => setSelectedDrawingId(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#070d1c] border border-[#1b294a] rounded text-slate-100"
                      >
                        {drawingOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={kind === 'drawing' && drawingOptions.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[#d4af37] hover:bg-[#f3c64f] disabled:opacity-40 text-[#040711] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.alertModal.createAlert}</span>
                </button>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300">
                  {t.alertModal.activeAlerts} ({symbolAlerts.length})
                </h4>
                {symbolAlerts.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.alertModal.noAlerts}</p>
                ) : (
                  <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-lg overflow-hidden">
                    {symbolAlerts.map((a) => (
                      <div
                        key={a.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-[#0c1428]/50"
                      >
                        <div className="text-xs text-slate-200">
                          {describeCondition(a.condition, a)}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onToggleAlert(a.id)}
                            className={`px-2 py-1 text-[11px] rounded cursor-pointer ${
                              a.active
                                ? 'bg-[#16a34a]/20 text-[#4ade80]'
                                : 'bg-[#111c36] text-slate-400'
                            }`}
                          >
                            {a.active ? t.common.active : 'Paused'}
                          </button>
                          <button
                            onClick={() => onDeleteAlert(a.id)}
                            className="p-1 text-slate-400 hover:text-[#f87171] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : triggeredHistory.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">{t.alertModal.noHistory}</p>
          ) : (
            <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-lg overflow-hidden">
              {triggeredHistory.map((h) => (
                <div key={h.id} className="px-4 py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-[#f3c64f]">{h.symbol}</div>
                    <div className="text-slate-200">{describeCondition(h.condition, h)}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-slate-400">
                    <div>
                      {t.alertModal.triggeredAt} {h.triggeredPrice?.toFixed(decimals)}
                    </div>
                    <div>
                      {h.triggeredAt ? new Date(h.triggeredAt).toLocaleTimeString() : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
