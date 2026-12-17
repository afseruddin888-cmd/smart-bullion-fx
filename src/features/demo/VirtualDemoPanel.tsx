import React, {useState} from 'react';
import {Check, Edit3, Plus, RotateCcw, ShieldAlert, ShieldCheck, User, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  DemoUserProfile,
  MarketQuote,
  PendingDemoOrder,
  VirtualDemoPosition,
} from '../../types/market';
import {computeDemoAccountMetrics, computeLivePnL} from './demoMath';

interface VirtualDemoPanelProps {
  profiles: DemoUserProfile[];
  activeProfile: DemoUserProfile;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, startingBalance: number) => void;
  onSetStartingBalance: (amount: number) => void;
  quotes: MarketQuote[];
  onClosePosition: (id: string, currentPrice: number) => void;
  onModifySlTp: (id: string, stopLoss: number, takeProfit: number) => void;
  onCancelPendingOrder: (id: string) => void;
  onResetBalance: () => void;
  onSelectSymbol: (symbol: string) => void;
  t: TranslationDictionary;
}

export {computeLivePnL};

const BALANCE_PRESETS = [1000, 5000, 10000, 25000, 50000, 100000];

export const VirtualDemoPanel: React.FC<VirtualDemoPanelProps> = ({
  profiles,
  activeProfile,
  onSelectProfile,
  onCreateProfile,
  onSetStartingBalance,
  quotes,
  onClosePosition,
  onModifySlTp,
  onCancelPendingOrder,
  onResetBalance,
  onSelectSymbol,
  t,
}) => {
  const [newProfileName, setNewProfileName] = useState('');
  const [customBalanceInput, setCustomBalanceInput] = useState(
    String(activeProfile.startingBalance)
  );
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [editSl, setEditSl] = useState('');
  const [editTp, setEditTp] = useState('');

  const quoteMap = new Map(quotes.map((q) => [q.symbol, q]));
  const openPositions = activeProfile.positions.filter((p) => p.status === 'open');
  const closedPositions = activeProfile.positions.filter((p) => p.status === 'closed');
  const pendingOrders: PendingDemoOrder[] = activeProfile.pendingOrders;

  const metrics = computeDemoAccountMetrics(
    activeProfile.balance,
    activeProfile.positions,
    pendingOrders,
    quotes
  );

  const startEditSlTp = (pos: VirtualDemoPosition, decimals: number) => {
    setEditingPosId(pos.id);
    setEditSl(pos.stopLoss.toFixed(decimals));
    setEditTp(pos.takeProfit.toFixed(decimals));
  };

  return (
    <div className="space-y-5">
      {/* Top Educational Banner & Per-User Demo Profile Switcher */}
      <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16a34a]/15 border border-[#16a34a]/45 text-[10px] font-bold text-[#4ade80]">
                <ShieldCheck className="w-3 h-3" />
                {t.demo.badge}
              </span>
              <h2 className="font-display text-lg font-bold text-slate-50">{t.demo.title}</h2>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#f3c64f] shrink-0" />
              <span>{t.demo.disclaimer}</span>
            </p>
          </div>

          <button
            onClick={onResetBalance}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#0c1428] border border-[#1b294a] text-slate-200 hover:border-[#d4af37] hover:text-[#f3c64f] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.demo.resetBalance}</span>
          </button>
        </div>

        {/* Profile Selector & Starting Balance Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-[#1b294a]">
          {/* Isolated Demo Profile Manager */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#f3c64f]" />
              <span>{t.demo.accountProfile}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activeProfile.id}
                onChange={(e) => onSelectProfile(e.target.value)}
                className="px-3 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-xs text-slate-100"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.balance.toLocaleString()})
                  </option>
                ))}
              </select>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newProfileName.trim()) return;
                  const bal = Math.min(
                    100000,
                    Math.max(1000, Number(customBalanceInput) || 10000)
                  );
                  onCreateProfile(newProfileName.trim(), bal);
                  setNewProfileName('');
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder={t.demo.profileNamePlaceholder}
                  className="px-2.5 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-xs text-slate-100 w-36"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#d4af37] text-[#040711] text-xs font-semibold hover:bg-[#f3c64f] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.demo.newProfile}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Starting Balance Selector ($1,000 â€“ $100,000) */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-400">
              {t.demo.selectStartingBalance} ($1,000â€“$100,000)
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {BALANCE_PRESETS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    setCustomBalanceInput(String(amt));
                    onSetStartingBalance(amt);
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                    activeProfile.startingBalance === amt
                      ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-bold'
                      : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:border-[#d4af37]'
                  }`}
                >
                  ${amt.toLocaleString()}
                </button>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = Math.min(
                    100000,
                    Math.max(1000, Number(customBalanceInput) || 10000)
                  );
                  setCustomBalanceInput(String(val));
                  onSetStartingBalance(val);
                }}
                className="flex items-center gap-1 ml-auto"
              >
                <input
                  type="number"
                  min={1000}
                  max={100000}
                  step={500}
                  value={customBalanceInput}
                  onChange={(e) => setCustomBalanceInput(e.target.value)}
                  aria-label={t.demo.customBalance}
                  className="w-24 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] font-mono text-xs text-slate-100"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded bg-[#111c36] border border-[#1b294a] text-[#f3c64f] text-[11px] font-semibold hover:border-[#d4af37] cursor-pointer"
                >
                  {t.demo.applyBalance}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Demo Account KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: t.demo.virtualBalance,
            value: `$${metrics.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
            tone: 'text-slate-100',
          },
          {
            label: t.demo.equity,
            value: `$${metrics.equity.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
            tone: metrics.floatingPnL >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]',
          },
          {
            label: t.demo.freeMargin,
            value: `$${metrics.freeMargin.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
            tone: 'text-slate-100',
          },
          {
            label: t.demo.usedMargin,
            value: `$${metrics.usedMargin.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
            tone: 'text-[#f3c64f]',
          },
          {
            label: t.demo.floatingPnL,
            value: `${metrics.floatingPnL >= 0 ? '+' : ''}$${metrics.floatingPnL.toFixed(2)}`,
            tone: metrics.floatingPnL >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]',
          },
          {
            label: t.demo.closedPnL,
            value: `${metrics.closedPnL >= 0 ? '+' : ''}$${metrics.closedPnL.toFixed(2)}`,
            tone: metrics.closedPnL >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]',
          },
          {label: t.demo.openPositions, value: String(metrics.openCount), tone: 'text-slate-100'},
          {label: t.demo.pendingOrders, value: String(metrics.pendingCount), tone: 'text-[#f3c64f]'},
          {label: t.demo.winRate, value: `${metrics.winRate}%`, tone: 'text-[#4ade80]'},
          {
            label: t.demo.totalTrades,
            value: String(metrics.closedCount),
            tone: 'text-slate-100',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[#070d1c] border border-[#1b294a] rounded-lg px-4 py-3"
          >
            <div className="text-[11px] text-slate-400">{kpi.label}</div>
            <div className={`font-mono text-base font-bold tabular-nums mt-0.5 ${kpi.tone}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Open Positions Table */}
      <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1b294a] flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-100">
            {t.demo.openPositions} ({openPositions.length})
          </h3>
        </div>

        {openPositions.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <div className="text-sm font-medium text-slate-200">{t.demo.noPositions}</div>
            <div className="text-xs text-slate-400 max-w-md mx-auto">{t.demo.noPositionsHint}</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#040711] text-slate-400 border-b border-[#1b294a]">
                <tr>
                  <th className="text-left px-4 py-2.5 font-medium">Pair</th>
                  <th className="text-left px-4 py-2.5 font-medium">{t.demo.direction}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.chart.lotSize}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.chart.entry}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.chart.stopLoss}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.chart.takeProfit}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.chart.riskReward}</th>
                  <th className="text-left px-4 py-2.5 font-medium">{t.demo.source}</th>
                  <th className="text-right px-4 py-2.5 font-medium">{t.demo.pnl}</th>
                  <th className="text-right px-4 py-2.5 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b294a]/60">
                {openPositions.map((pos) => {
                  const q = quoteMap.get(pos.symbol);
                  const decimals = q?.decimals ?? 2;
                  const markPrice =
                    q !== undefined ? (pos.direction === 'BUY' ? q.bid : q.ask) : pos.entryPrice;
                  const pnl = computeLivePnL(pos, markPrice);
                  const isEditing = editingPosId === pos.id;
                  return (
                    <tr key={pos.id} className="hover:bg-[#0c1428]">
                      <td className="px-4 py-2.5">
                        <button
                          onClick={() => onSelectSymbol(pos.symbol)}
                          className="font-display font-bold text-[#f3c64f] hover:underline cursor-pointer"
                        >
                          {pos.symbol}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 font-semibold">
                        <span
                          className={
                            pos.direction === 'BUY' ? 'text-[#4ade80]' : 'text-[#f87171]'
                          }
                        >
                          {pos.direction}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-200">
                        {pos.lotSize.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-200">
                        {pos.entryPrice.toFixed(decimals)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#fca5a5]">
                        {isEditing ? (
                          <input
                            type="number"
                            step="any"
                            value={editSl}
                            onChange={(e) => setEditSl(e.target.value)}
                            className="w-24 px-1.5 py-0.5 rounded bg-[#040711] border border-[#dc2626] text-right font-mono text-xs"
                          />
                        ) : (
                          pos.stopLoss.toFixed(decimals)
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#86efac]">
                        {isEditing ? (
                          <input
                            type="number"
                            step="any"
                            value={editTp}
                            onChange={(e) => setEditTp(e.target.value)}
                            className="w-24 px-1.5 py-0.5 rounded bg-[#040711] border border-[#16a34a] text-right font-mono text-xs"
                          />
                        ) : (
                          pos.takeProfit.toFixed(decimals)
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#f3c64f]">
                        1:{pos.riskReward.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-slate-400">
                        {pos.dataSource === 'real' ? 'Real' : pos.dataSource === 'indicative' ? 'Indicative · OTC' : 'Simulated'}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono font-semibold tabular-nums ${
                          pnl >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => {
                                  const nextSl = Number(editSl);
                                  const nextTp = Number(editTp);
                                  if (Number.isFinite(nextSl) && Number.isFinite(nextTp)) {
                                    onModifySlTp(pos.id, nextSl, nextTp);
                                  }
                                  setEditingPosId(null);
                                }}
                                className="p-1 rounded bg-[#16a34a] text-white cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingPosId(null)}
                                className="p-1 rounded bg-[#1b294a] text-slate-200 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => startEditSlTp(pos, decimals)}
                              title={t.demo.modifySlTp}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-[#1b294a] text-slate-300 hover:border-[#d4af37] hover:text-[#f3c64f] cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>{t.demo.modifySlTp}</span>
                            </button>
                          )}
                          <button
                            onClick={() => onClosePosition(pos.id, markPrice)}
                            className="px-2.5 py-1 text-[11px] font-medium rounded border border-[#1b294a] text-slate-200 hover:border-[#f87171] hover:text-[#f87171] cursor-pointer"
                          >
                            {t.demo.closePosition}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending Demo Orders */}
      <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1b294a]">
          <h3 className="font-display text-sm font-semibold text-slate-100">
            {t.demo.pendingOrders} ({pendingOrders.length})
          </h3>
        </div>
        {pendingOrders.length === 0 ? (
          <div className="p-5 text-xs text-slate-400">{t.demo.noPendingOrders}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#040711] text-slate-400 border-b border-[#1b294a]">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Pair</th>
                  <th className="text-left px-4 py-2 font-medium">
                    {t.demo.orderPanel.orderType}
                  </th>
                  <th className="text-right px-4 py-2 font-medium">
                    {t.demo.orderPanel.triggerPrice}
                  </th>
                  <th className="text-right px-4 py-2 font-medium">{t.chart.lotSize}</th>
                  <th className="text-right px-4 py-2 font-medium">{t.chart.stopLoss}</th>
                  <th className="text-right px-4 py-2 font-medium">{t.chart.takeProfit}</th>
                  <th className="text-right px-4 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b294a]/60">
                {pendingOrders.map((ord) => {
                  const dec = quoteMap.get(ord.symbol)?.decimals ?? 2;
                  return (
                    <tr key={ord.id} className="hover:bg-[#0c1428]">
                      <td className="px-4 py-2 font-display font-bold text-[#f3c64f]">
                        {ord.symbol}
                      </td>
                      <td className="px-4 py-2 font-semibold text-slate-200 uppercase">
                        {ord.orderType.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-slate-100">
                        {ord.triggerPrice.toFixed(dec)}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-slate-200">
                        {ord.lotSize.toFixed(2)}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-[#fca5a5]">
                        {ord.stopLoss.toFixed(dec)}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-[#86efac]">
                        {ord.takeProfit.toFixed(dec)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          onClick={() => onCancelPendingOrder(ord.id)}
                          className="px-2.5 py-1 text-[11px] rounded border border-[#1b294a] text-[#fca5a5] hover:border-[#dc2626] cursor-pointer"
                        >
                          {t.demo.cancelOrder}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Closed Trade History */}
      {closedPositions.length > 0 && (
        <div className="bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1b294a]">
            <h3 className="font-display text-sm font-semibold text-slate-100">
              {t.demo.history} ({closedPositions.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <tbody className="divide-y divide-[#1b294a]/60">
                {closedPositions.map((pos) => {
                  const dec = quoteMap.get(pos.symbol)?.decimals ?? 2;
                  return (
                    <tr key={pos.id} className="hover:bg-[#0c1428]">
                      <td className="px-4 py-2.5 font-display font-bold text-slate-200">
                        {pos.symbol}
                      </td>
                      <td
                        className={`px-4 py-2.5 font-semibold ${
                          pos.direction === 'BUY' ? 'text-[#4ade80]' : 'text-[#f87171]'
                        }`}
                      >
                        {pos.direction} ({pos.lotSize.toFixed(2)})
                      </td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-slate-400">
                        {pos.entryPrice.toFixed(dec)} â†’ {(pos.exitPrice ?? pos.entryPrice).toFixed(dec)}
                      </td>
                      <td className="px-4 py-2.5 text-[11px] uppercase text-slate-400">
                        {pos.closedReason ?? 'manual'}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono font-semibold tabular-nums ${
                          pos.virtualPnL >= 0 ? 'text-[#4ade80]' : 'text-[#f87171]'
                        }`}
                      >
                        {pos.virtualPnL >= 0 ? '+' : ''}${pos.virtualPnL.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

