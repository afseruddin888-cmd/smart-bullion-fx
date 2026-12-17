import React, {useState} from 'react';
import {Eye, EyeOff, Lock, Plus, Save, Trash2, Unlock, X} from 'lucide-react';
import {computePositionStats} from '../../features/demo/demoMath';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  ChartDrawing,
  DrawingLineStyle,
  DrawingStyleConfig,
  FibLevelConfig,
  GannAngleConfig,
  PositionAnalysisDrawing,
} from '../../types/market';
import {
  DEFAULT_FIB_LEVELS,
  DEFAULT_GANN_ANGLES,
  getDrawingLabel,
  isFibonacciTool,
  isGannTool,
  isVectorDrawing,
} from './toolRegistry';

interface DrawingSettingsModalProps {
  drawing: ChartDrawing | null;
  decimals: number;
  onClose: () => void;
  onUpdateDrawing: (updated: ChartDrawing) => void;
  onSaveAsDefaults: (style: DrawingStyleConfig) => void;
  onDeleteDrawing: (id: string) => void;
  onOpenDemoFromPosition?: (pos: PositionAnalysisDrawing) => void;
  t: TranslationDictionary;
}

export const DrawingSettingsModal: React.FC<DrawingSettingsModalProps> = ({
  drawing,
  decimals,
  onClose,
  onUpdateDrawing,
  onSaveAsDefaults,
  onDeleteDrawing,
  onOpenDemoFromPosition,
  t,
}) => {
  const [newFibVal, setNewFibVal] = useState('0.886');

  if (!drawing) return null;

  const isPosition = drawing.type === 'buy_analysis' || drawing.type === 'sell_analysis';
  const posDrawing = isPosition ? (drawing as PositionAnalysisDrawing) : null;
  const posStats = posDrawing
    ? computePositionStats(
        posDrawing.symbol,
        posDrawing.direction,
        posDrawing.entryPrice,
        posDrawing.stopLoss,
        posDrawing.takeProfit,
        posDrawing.lotSize ?? 0.1
      )
    : null;
  const currentColor =
    drawing.type === 'buy_analysis'
      ? '#16a34a'
      : drawing.type === 'sell_analysis'
      ? '#dc2626'
      : 'color' in drawing
      ? drawing.color
      : '#f3c64f';

  const currentBgColor =
    'bgColor' in drawing && drawing.bgColor ? drawing.bgColor : currentColor;

  const currentWidth = 'lineWidth' in drawing ? drawing.lineWidth ?? 1.75 : 1.5;
  const currentStyle: DrawingLineStyle =
    'lineStyle' in drawing ? drawing.lineStyle ?? 'solid' : 'solid';
  const currentOpacity = 'fillOpacity' in drawing ? drawing.fillOpacity ?? 0.14 : 0.14;

  const isFib = isFibonacciTool(drawing.type);
  const isGann = isGannTool(drawing.type);
  const isVec = isVectorDrawing(drawing);

  const fibLevels: FibLevelConfig[] =
    'fibLevels' in drawing && drawing.fibLevels?.length
      ? drawing.fibLevels
      : DEFAULT_FIB_LEVELS;

  const gannAngles: GannAngleConfig[] =
    'gannAngles' in drawing && drawing.gannAngles?.length
      ? drawing.gannAngles
      : DEFAULT_GANN_ANGLES;

  const patchDrawing = (patch: Record<string, unknown>) => {
    onUpdateDrawing({...drawing, ...patch} as ChartDrawing);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#f3c64f]">
              {t.drawingStudio.props.settingsTitle}
            </h3>
            <p className="text-[11px] text-slate-400">{getDrawingLabel(drawing, t, decimals)}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {posDrawing && posStats && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-[#facc15] font-semibold">{t.chart.entry}</span>
                  <input
                    type="number"
                    step={Math.pow(10, -decimals)}
                    value={posDrawing.entryPrice}
                    disabled={posDrawing.locked}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v) || v <= 0) return;
                      const risk = Math.abs(v - posDrawing.stopLoss);
                      const reward = Math.abs(posDrawing.takeProfit - v);
                      patchDrawing({
                        entryPrice: v,
                        riskReward: risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward,
                      });
                    }}
                    className="w-full px-2.5 py-1.5 rounded bg-[#040711] border border-[#facc15]/40 font-mono text-slate-100"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-slate-300 font-semibold">{t.drawingStudio.props.positionSize}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="100"
                    value={posDrawing.lotSize ?? 0.1}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v) || v < 0.01) return;
                      patchDrawing({lotSize: v});
                    }}
                    className="w-full px-2.5 py-1.5 rounded bg-[#040711] border border-[#1b294a] font-mono text-[#f3c64f]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[#f87171] font-semibold">{t.chart.stopLoss}</span>
                  <input
                    type="number"
                    step={Math.pow(10, -decimals)}
                    value={posDrawing.stopLoss}
                    disabled={posDrawing.locked}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v) || v <= 0) return;
                      const risk = Math.abs(posDrawing.entryPrice - v);
                      const reward = Math.abs(posDrawing.takeProfit - posDrawing.entryPrice);
                      patchDrawing({
                        stopLoss: v,
                        riskReward: risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward,
                      });
                    }}
                    className="w-full px-2.5 py-1.5 rounded bg-[#040711] border border-[#ef4444]/40 font-mono text-slate-100"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[#4ade80] font-semibold">{t.chart.takeProfit}</span>
                  <input
                    type="number"
                    step={Math.pow(10, -decimals)}
                    value={posDrawing.takeProfit}
                    disabled={posDrawing.locked}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isFinite(v) || v <= 0) return;
                      const risk = Math.abs(posDrawing.entryPrice - posDrawing.stopLoss);
                      const reward = Math.abs(v - posDrawing.entryPrice);
                      patchDrawing({
                        takeProfit: v,
                        riskReward: risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward,
                      });
                    }}
                    className="w-full px-2.5 py-1.5 rounded bg-[#040711] border border-[#22c55e]/40 font-mono text-slate-100"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex items-center justify-between p-2 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                  <span className="text-[11px]">{t.drawingStudio.props.entryColor}</span>
                  <input
                    type="color"
                    value={posDrawing.entryColor ?? '#facc15'}
                    onChange={(e) => patchDrawing({entryColor: e.target.value})}
                    className="w-6 h-6 bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between p-2 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                  <span className="text-[11px]">{t.drawingStudio.props.slColor}</span>
                  <input
                    type="color"
                    value={posDrawing.slColor ?? '#ef4444'}
                    onChange={(e) => patchDrawing({slColor: e.target.value})}
                    className="w-6 h-6 bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between p-2 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                  <span className="text-[11px]">{t.drawingStudio.props.tpColor}</span>
                  <input
                    type="color"
                    value={posDrawing.tpColor ?? '#22c55e'}
                    onChange={(e) => patchDrawing({tpColor: e.target.value})}
                    className="w-6 h-6 bg-transparent cursor-pointer"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded bg-[#040711] border border-[#1b294a] font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.drawingStudio.props.riskAmount}:</span>
                  <span className="text-[#f87171] font-bold">-${posStats.riskAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.drawingStudio.props.potentialProfit}:</span>
                  <span className="text-[#4ade80] font-bold">+${posStats.potentialProfit.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.drawingStudio.props.slDistance}:</span>
                  <span className="text-slate-200">
                    {posStats.slDistanceDisplay} {posStats.distanceUnit} (-{posStats.slDistancePercent}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.drawingStudio.props.tpDistance}:</span>
                  <span className="text-slate-200">
                    {posStats.tpDistanceDisplay} {posStats.distanceUnit} (+{posStats.tpDistancePercent}%)
                  </span>
                </div>
                <div className="flex justify-between col-span-2 pt-1 border-t border-[#1b294a]">
                  <span className="text-slate-400">{t.chart.riskReward}:</span>
                  <span className="text-[#f3c64f] font-bold">1 : {posStats.riskReward.toFixed(2)}</span>
                </div>
              </div>

              {onOpenDemoFromPosition && (
                <button
                  onClick={() => {
                    onOpenDemoFromPosition(posDrawing);
                    onClose();
                  }}
                  className="w-full py-2 rounded bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] font-bold cursor-pointer"
                >
                  {t.drawingStudio.props.sendToDemo}
                </button>
              )}
            </div>
          )}

          {!isPosition && (
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-2.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                <span>{t.drawingStudio.props.color}</span>
                <input
                  type="color"
                  value={currentColor}
                  onChange={(e) => patchDrawing({color: e.target.value})}
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                <span>{t.drawingStudio.props.bgColor}</span>
                <input
                  type="color"
                  value={currentBgColor}
                  onChange={(e) => patchDrawing({bgColor: e.target.value})}
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                <span>{t.drawingStudio.props.thickness}</span>
                <select
                  value={currentWidth}
                  onChange={(e) => patchDrawing({lineWidth: Number(e.target.value)})}
                  className="bg-[#070d1c] border border-[#1b294a] rounded px-2 py-1 font-mono"
                >
                  <option value={1}>1px</option>
                  <option value={1.75}>2px</option>
                  <option value={3}>3px</option>
                  <option value={4}>4px</option>
                  <option value={6}>6px</option>
                </select>
              </label>

              <label className="flex items-center justify-between p-2.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
                <span>{t.drawingStudio.props.lineStyle}</span>
                <select
                  value={currentStyle}
                  onChange={(e) => patchDrawing({lineStyle: e.target.value as DrawingLineStyle})}
                  className="bg-[#070d1c] border border-[#1b294a] rounded px-2 py-1"
                >
                  <option value="solid">{t.drawingStudio.props.solid}</option>
                  <option value="dashed">{t.drawingStudio.props.dashed}</option>
                  <option value="dotted">{t.drawingStudio.props.dotted}</option>
                </select>
              </label>
            </div>
          )}

          {(isVec || isPosition) && (
            <label className="flex items-center justify-between p-2.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200">
              <span>
                {t.drawingStudio.props.fillOpacity} ({Math.round(currentOpacity * 100)}%)
              </span>
              <input
                type="range"
                min={0}
                max={80}
                value={Math.round(currentOpacity * 100)}
                onChange={(e) => patchDrawing({fillOpacity: Number(e.target.value) / 100})}
                className="w-40 accent-[#d4af37] cursor-pointer"
              />
            </label>
          )}

          {(drawing.type === 'hline' || isVec) && (
            <label className="block space-y-1">
              <span className="text-slate-400">{t.drawingStudio.props.textLabel}</span>
              <input
                type="text"
                value={drawing.type === 'hline' ? drawing.label ?? '' : isVec ? drawing.text ?? '' : ''}
                onChange={(e) =>
                  drawing.type === 'hline'
                    ? patchDrawing({label: e.target.value})
                    : patchDrawing({text: e.target.value})
                }
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#1b294a] text-slate-100"
              />
            </label>
          )}

          {isVec && drawing.type === 'image' && (
            <label className="block space-y-1">
              <span className="text-slate-400">{t.drawingStudio.props.imageUrl}</span>
              <input
                type="url"
                value={drawing.imageDataUrl ?? ''}
                onChange={(e) => patchDrawing({imageDataUrl: e.target.value})}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded bg-[#040711] border border-[#1b294a] text-slate-100"
              />
            </label>
          )}

          {isVec && drawing.type === 'table' && drawing.tableRows && (
            <div className="space-y-2 p-3 rounded bg-[#040711] border border-[#1b294a]">
              <div className="font-semibold text-slate-200">Table Rows</div>
              {drawing.tableRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) => {
                      const next = drawing.tableRows!.map((r, i) =>
                        i === idx ? {...r, label: e.target.value} : r
                      );
                      patchDrawing({tableRows: next});
                    }}
                    className="px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a] text-slate-200"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => {
                      const next = drawing.tableRows!.map((r, i) =>
                        i === idx ? {...r, value: e.target.value} : r
                      );
                      patchDrawing({tableRows: next});
                    }}
                    className="px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a] text-slate-100 font-mono"
                  />
                </div>
              ))}
            </div>
          )}

          {isFib && (
            <div className="p-3 rounded bg-[#040711] border border-[#1b294a] space-y-2">
              <div className="font-semibold text-[#f3c64f]">{t.drawingStudio.props.fibLevels}</div>
              <div className="flex flex-wrap gap-1.5">
                {fibLevels.map((lvl, idx) => (
                  <div
                    key={`${lvl.value}-${idx}`}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a]"
                  >
                    <input
                      type="checkbox"
                      checked={lvl.enabled}
                      onChange={(e) =>
                        patchDrawing({
                          fibLevels: fibLevels.map((item, i) =>
                            i === idx ? {...item, enabled: e.target.checked} : item
                          ),
                        })
                      }
                      className="accent-[#d4af37]"
                    />
                    <input
                      type="number"
                      step="0.001"
                      value={lvl.value}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isFinite(v)) return;
                        patchDrawing({
                          fibLevels: fibLevels.map((item, i) =>
                            i === idx ? {...item, value: v} : item
                          ),
                        });
                      }}
                      className="w-12 bg-transparent font-mono text-slate-100 outline-none"
                    />
                    <input
                      type="color"
                      value={lvl.color || currentColor}
                      onChange={(e) =>
                        patchDrawing({
                          fibLevels: fibLevels.map((item, i) =>
                            i === idx ? {...item, color: e.target.value} : item
                          ),
                        })
                      }
                      className="w-4 h-4 bg-transparent cursor-pointer"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5 pt-1">
                <input
                  type="number"
                  step="0.001"
                  value={newFibVal}
                  onChange={(e) => setNewFibVal(e.target.value)}
                  className="w-20 px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a] font-mono text-slate-100"
                />
                <button
                  onClick={() => {
                    const num = Number(newFibVal);
                    if (!Number.isFinite(num)) return;
                    patchDrawing({
                      fibLevels: [...fibLevels, {value: num, enabled: true, color: currentColor}],
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#d4af37] text-[#040711] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t.drawingStudio.props.addLevel}</span>
                </button>
              </div>
            </div>
          )}

          {isGann && (
            <div className="p-3 rounded bg-[#040711] border border-[#1b294a] space-y-2">
              <div className="font-semibold text-[#f3c64f]">{t.drawingStudio.props.gannAngles}</div>
              <div className="flex flex-wrap gap-1.5">
                {gannAngles.map((ang, idx) => (
                  <div
                    key={`${ang.ratio}-${idx}`}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-[#070d1c] border border-[#1b294a]"
                  >
                    <input
                      type="checkbox"
                      checked={ang.enabled}
                      onChange={(e) =>
                        patchDrawing({
                          gannAngles: gannAngles.map((item, i) =>
                            i === idx ? {...item, enabled: e.target.checked} : item
                          ),
                        })
                      }
                      className="accent-[#d4af37]"
                    />
                    <span className="font-mono text-slate-200">{ang.ratio}</span>
                    <input
                      type="color"
                      value={ang.color || currentColor}
                      onChange={(e) =>
                        patchDrawing({
                          gannAngles: gannAngles.map((item, i) =>
                            i === idx ? {...item, color: e.target.value} : item
                          ),
                        })
                      }
                      className="w-4 h-4 bg-transparent cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#1b294a]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => patchDrawing({locked: !drawing.locked})}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:border-[#d4af37] cursor-pointer"
              >
                {drawing.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>
                  {drawing.locked ? t.drawingStudio.props.unlock : t.drawingStudio.props.lock}
                </span>
              </button>

              <button
                onClick={() => patchDrawing({hidden: !drawing.hidden})}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:border-[#d4af37] cursor-pointer"
              >
                {drawing.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>
                  {drawing.hidden ? t.drawingStudio.props.show : t.drawingStudio.props.hide}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onSaveAsDefaults({
                    color: currentColor,
                    bgColor: currentBgColor,
                    lineWidth: currentWidth,
                    lineStyle: currentStyle,
                    fillOpacity: currentOpacity,
                    extendLeft: 'extendLeft' in drawing ? Boolean(drawing.extendLeft) : false,
                    extendRight: 'extendRight' in drawing ? Boolean(drawing.extendRight) : false,
                    fibLevels: isFib ? fibLevels : undefined,
                    gannAngles: isGann ? gannAngles : undefined,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#040711] border border-[#1b294a] text-[#f3c64f] hover:border-[#d4af37] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t.drawingStudio.props.saveDefaults}</span>
              </button>

              <button
                onClick={() => {
                  onDeleteDrawing(drawing.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#dc2626]/20 border border-[#dc2626]/50 text-[#f87171] hover:bg-[#dc2626]/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.drawingStudio.props.delete}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
