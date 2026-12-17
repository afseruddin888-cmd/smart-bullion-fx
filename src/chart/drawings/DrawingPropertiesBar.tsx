import React, {useState} from 'react';
import {
  Copy,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Save,
  Settings2,
  SlidersHorizontal,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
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

interface DrawingPropertiesBarProps {
  drawing: ChartDrawing;
  decimals: number;
  onUpdateDrawing: (updated: ChartDrawing) => void;
  onDuplicateDrawing: (drawing: ChartDrawing) => void;
  onDeleteDrawing: (id: string) => void;
  onSaveAsDefaults: (style: DrawingStyleConfig) => void;
  onOpenSettingsModal: () => void;
  onOpenDemoFromPosition?: (pos: PositionAnalysisDrawing) => void;
  onCloseSelection: () => void;
  t: TranslationDictionary;
}

const PRESET_COLORS = ['#f3c64f', '#38bdf8', '#4ade80', '#f87171', '#c084fc', '#e2e8f0'];

export const DrawingPropertiesBar: React.FC<DrawingPropertiesBarProps> = ({
  drawing,
  decimals,
  onUpdateDrawing,
  onDuplicateDrawing,
  onDeleteDrawing,
  onSaveAsDefaults,
  onOpenSettingsModal,
  onOpenDemoFromPosition,
  onCloseSelection,
  t,
}) => {
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [newFibVal, setNewFibVal] = useState('0.886');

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

  const currentFillOpacity = 'fillOpacity' in drawing ? drawing.fillOpacity ?? (isPosition ? 0.22 : 0.14) : 0.14;

  const isVec = isVectorDrawing(drawing);
  const supportsFill = isVec || isPosition;

  const supportsExtend =
    drawing.type === 'trendline' ||
    (isVec &&
      (drawing.type === 'fib_retracement' ||
        drawing.type === 'fib_extension' ||
        drawing.type === 'fib_channel' ||
        drawing.type === 'parallel_channel' ||
        drawing.type === 'ray' ||
        drawing.type === 'extended_line' ||
        drawing.type === 'rectangle'));

  const supportsText =
    drawing.type === 'hline' ||
    (isVec &&
      (drawing.type === 'text' ||
        drawing.type === 'note' ||
        drawing.type === 'callout' ||
        drawing.type === 'price_note' ||
        drawing.type === 'callout_arrow' ||
        drawing.type === 'comment' ||
        drawing.type === 'signpost' ||
        drawing.type === 'flag' ||
        drawing.type === 'pin' ||
        drawing.type === 'marker' ||
        drawing.type === 'idea' ||
        drawing.type === 'table'));

  const isFib = isFibonacciTool(drawing.type);
  const isGann = isGannTool(drawing.type);

  const fibLevels: FibLevelConfig[] =
    'fibLevels' in drawing && drawing.fibLevels?.length
      ? drawing.fibLevels
      : DEFAULT_FIB_LEVELS;

  const gannAngles: GannAngleConfig[] =
    'gannAngles' in drawing && drawing.gannAngles?.length
      ? drawing.gannAngles
      : DEFAULT_GANN_ANGLES;

  const updateStyleField = (patch: Record<string, unknown>) => {
    onUpdateDrawing({...drawing, ...patch} as ChartDrawing);
  };

  return (
    <div className="bg-[#0c1428] border-b border-[#1b294a] px-3 py-1.5 flex flex-wrap items-center gap-2 text-xs relative z-20">
      <span className="font-display font-semibold text-[#f3c64f] truncate max-w-[170px]">
        {getDrawingLabel(drawing, t, decimals)}
      </span>

      <div className="w-px h-4 bg-[#1b294a]" />

      {/* Position Tool Quick Numeric & Color Controls */}
      {posDrawing && posStats && (
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1 bg-[#040711] border border-[#facc15]/40 rounded px-1.5 py-0.5">
            <input
              type="color"
              value={posDrawing.entryColor ?? '#facc15'}
              onChange={(e) => updateStyleField({entryColor: e.target.value})}
              title={t.drawingStudio.props.entryColor}
              className="w-3.5 h-3.5 bg-transparent cursor-pointer"
            />
            <span className="text-[10px] text-[#facc15] font-semibold">E</span>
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
                const rr = risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward;
                updateStyleField({entryPrice: v, riskReward: rr});
              }}
              className="w-20 bg-transparent font-mono text-[11px] text-slate-100 outline-none"
            />
          </label>

          <label className="flex items-center gap-1 bg-[#040711] border border-[#ef4444]/40 rounded px-1.5 py-0.5">
            <input
              type="color"
              value={posDrawing.slColor ?? '#ef4444'}
              onChange={(e) => updateStyleField({slColor: e.target.value})}
              title={t.drawingStudio.props.slColor}
              className="w-3.5 h-3.5 bg-transparent cursor-pointer"
            />
            <span className="text-[10px] text-[#f87171] font-semibold">SL</span>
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
                const rr = risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward;
                updateStyleField({stopLoss: v, riskReward: rr});
              }}
              className="w-20 bg-transparent font-mono text-[11px] text-slate-100 outline-none"
            />
          </label>

          <label className="flex items-center gap-1 bg-[#040711] border border-[#22c55e]/40 rounded px-1.5 py-0.5">
            <input
              type="color"
              value={posDrawing.tpColor ?? '#22c55e'}
              onChange={(e) => updateStyleField({tpColor: e.target.value})}
              title={t.drawingStudio.props.tpColor}
              className="w-3.5 h-3.5 bg-transparent cursor-pointer"
            />
            <span className="text-[10px] text-[#4ade80] font-semibold">TP</span>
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
                const rr = risk > 0 ? Number((reward / risk).toFixed(2)) : posDrawing.riskReward;
                updateStyleField({takeProfit: v, riskReward: rr});
              }}
              className="w-20 bg-transparent font-mono text-[11px] text-slate-100 outline-none"
            />
          </label>

          <label className="flex items-center gap-1 bg-[#040711] border border-[#1b294a] rounded px-1.5 py-0.5">
            <span className="text-[10px] text-slate-400">Lot</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="100"
              value={posDrawing.lotSize ?? 0.1}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isFinite(v) || v < 0.01) return;
                updateStyleField({lotSize: v});
              }}
              className="w-12 bg-transparent font-mono text-[11px] text-[#f3c64f] outline-none"
            />
          </label>

          <span className="px-2 py-0.5 rounded bg-[#040711] border border-[#1b294a] font-mono text-[10px] text-slate-200">
            <span className="text-[#f87171]">-${posStats.riskAmount.toFixed(2)}</span>
            <span className="mx-1 text-slate-500">/</span>
            <span className="text-[#4ade80]">+${posStats.potentialProfit.toFixed(2)}</span>
          </span>

          {onOpenDemoFromPosition && (
            <button
              onClick={() => onOpenDemoFromPosition(posDrawing)}
              className="px-2 py-1 rounded bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] font-semibold text-[11px] cursor-pointer"
            >
              {t.drawingStudio.props.sendToDemo}
            </button>
          )}
        </div>
      )}

      {/* Stroke Color Swatches + Picker */}
      {!isPosition && (
        <div className="flex items-center gap-1">
          {PRESET_COLORS.map((hex) => (
            <button
              key={hex}
              onClick={() => updateStyleField({color: hex})}
              aria-label={hex}
              style={{backgroundColor: hex}}
              className={`w-4 h-4 rounded-sm cursor-pointer border ${
                currentColor.toLowerCase() === hex ? 'border-white scale-110' : 'border-transparent'
              }`}
            />
          ))}
          <input
            type="color"
            value={currentColor}
            onChange={(e) => updateStyleField({color: e.target.value})}
            title={t.drawingStudio.props.color}
            className="w-5 h-5 bg-transparent cursor-pointer"
          />
        </div>
      )}

      {/* Background Fill Color */}
      {isVec && (
        <label className="flex items-center gap-1 text-[11px] text-slate-300">
          <span>BG</span>
          <input
            type="color"
            value={currentBgColor}
            onChange={(e) => updateStyleField({bgColor: e.target.value})}
            title={t.drawingStudio.props.bgColor}
            className="w-5 h-5 bg-transparent cursor-pointer"
          />
        </label>
      )}

      {/* Line Thickness */}
      <select
        value={currentWidth}
        onChange={(e) => updateStyleField({lineWidth: Number(e.target.value)})}
        aria-label={t.drawingStudio.props.thickness}
        className="px-1.5 py-1 bg-[#040711] border border-[#1b294a] rounded text-[11px] font-mono text-slate-200"
      >
        <option value={1}>1px</option>
        <option value={1.75}>2px</option>
        <option value={3}>3px</option>
        <option value={4}>4px</option>
      </select>

      {/* Line Style */}
      <select
        value={currentStyle}
        onChange={(e) => updateStyleField({lineStyle: e.target.value as DrawingLineStyle})}
        aria-label={t.drawingStudio.props.lineStyle}
        className="px-1.5 py-1 bg-[#040711] border border-[#1b294a] rounded text-[11px] text-slate-200"
      >
        <option value="solid">{t.drawingStudio.props.solid}</option>
        <option value="dashed">{t.drawingStudio.props.dashed}</option>
        <option value="dotted">{t.drawingStudio.props.dotted}</option>
      </select>

      {/* Fill Opacity */}
      {supportsFill && (
        <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
          <span>{t.drawingStudio.props.fillOpacity}</span>
          <input
            type="range"
            min={0}
            max={60}
            value={Math.round(currentFillOpacity * 100)}
            onChange={(e) => updateStyleField({fillOpacity: Number(e.target.value) / 100})}
            className="w-14 accent-[#d4af37] cursor-pointer"
          />
        </label>
      )}

      {/* Extend Left / Right */}
      {supportsExtend && (
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              updateStyleField({
                extendLeft: !('extendLeft' in drawing && drawing.extendLeft),
              })
            }
            className={`px-2 py-0.5 text-[11px] rounded border cursor-pointer ${
              'extendLeft' in drawing && drawing.extendLeft
                ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-semibold'
                : 'bg-[#040711] text-slate-300 border-[#1b294a]'
            }`}
          >
            ←
          </button>
          <button
            onClick={() =>
              updateStyleField({
                extendRight: !('extendRight' in drawing && drawing.extendRight),
              })
            }
            className={`px-2 py-0.5 text-[11px] rounded border cursor-pointer ${
              'extendRight' in drawing && drawing.extendRight
                ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-semibold'
                : 'bg-[#040711] text-slate-300 border-[#1b294a]'
            }`}
          >
            →
          </button>
        </div>
      )}

      {/* Text / Note Editor */}
      {supportsText && (
        <input
          type="text"
          value={drawing.type === 'hline' ? drawing.label ?? '' : isVec ? drawing.text ?? '' : ''}
          onChange={(e) =>
            drawing.type === 'hline'
              ? updateStyleField({label: e.target.value})
              : updateStyleField({text: e.target.value})
          }
          placeholder={t.drawingStudio.props.textLabel}
          className="px-2 py-1 w-32 bg-[#040711] border border-[#1b294a] rounded text-[11px] text-slate-100"
        />
      )}

      {/* Fibonacci Levels / Gann Angles Editor Button */}
      {(isFib || isGann) && (
        <button
          onClick={() => setLevelsOpen((v) => !v)}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border cursor-pointer ${
            levelsOpen
              ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-semibold'
              : 'bg-[#040711] text-[#f3c64f] border-[#1b294a] hover:border-[#d4af37]'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>{isFib ? t.drawingStudio.props.fibLevels : t.drawingStudio.props.gannAngles}</span>
        </button>
      )}

      <div className="flex-1" />

      {/* Full Settings / Lock / Hide / Duplicate / Save Defaults / Delete */}
      <div className="flex items-center gap-1">
        <button
          onClick={onOpenSettingsModal}
          title={t.drawingStudio.props.settingsTitle}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] text-[#f3c64f] hover:border-[#d4af37] text-[11px] cursor-pointer"
        >
          <Settings2 className="w-3 h-3" />
          <span className="hidden lg:inline">{t.toolbar.settings}</span>
        </button>

        <button
          onClick={() => updateStyleField({locked: !drawing.locked})}
          title={drawing.locked ? t.drawingStudio.props.unlock : t.drawingStudio.props.lock}
          className={`p-1.5 rounded border cursor-pointer ${
            drawing.locked
              ? 'bg-[#d4af37] text-[#040711] border-[#d4af37]'
              : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:text-white'
          }`}
        >
          {drawing.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={() => updateStyleField({hidden: !drawing.hidden})}
          title={drawing.hidden ? t.drawingStudio.props.show : t.drawingStudio.props.hide}
          className={`p-1.5 rounded border cursor-pointer ${
            drawing.hidden
              ? 'bg-[#d4af37] text-[#040711] border-[#d4af37]'
              : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:text-white'
          }`}
        >
          {drawing.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={() => onDuplicateDrawing(drawing)}
          title={t.drawingStudio.props.duplicate}
          className="p-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() =>
            onSaveAsDefaults({
              color: currentColor,
              bgColor: currentBgColor,
              lineWidth: currentWidth,
              lineStyle: currentStyle,
              fillOpacity: currentFillOpacity,
              extendLeft: 'extendLeft' in drawing ? Boolean(drawing.extendLeft) : false,
              extendRight: 'extendRight' in drawing ? Boolean(drawing.extendRight) : false,
              fibLevels: isFib ? fibLevels : undefined,
              gannAngles: isGann ? gannAngles : undefined,
            })
          }
          title={t.drawingStudio.props.saveDefaults}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] text-[11px] cursor-pointer"
        >
          <Save className="w-3 h-3" />
          <span className="hidden xl:inline">{t.drawingStudio.props.saveDefaults}</span>
        </button>

        <button
          onClick={() => onDeleteDrawing(drawing.id)}
          title={t.drawingStudio.props.delete}
          className="p-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f87171] cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onCloseSelection}
          aria-label={t.common.close}
          className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Expandable Fib Levels or Gann Angles Popover */}
      {levelsOpen && (isFib || isGann) && (
        <div className="w-full pt-2 mt-1 border-t border-[#1b294a] flex flex-wrap items-center gap-2">
          {isFib && (
            <>
              {fibLevels.map((lvl, idx) => (
                <div
                  key={`${lvl.value}-${idx}`}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-[#040711] border border-[#1b294a]"
                >
                  <input
                    type="checkbox"
                    checked={lvl.enabled}
                    onChange={(e) => {
                      const next = fibLevels.map((item, i) =>
                        i === idx ? {...item, enabled: e.target.checked} : item
                      );
                      updateStyleField({fibLevels: next});
                    }}
                    className="accent-[#d4af37]"
                  />
                  <input
                    type="number"
                    step="0.001"
                    value={lvl.value}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isFinite(val)) return;
                      const next = fibLevels.map((item, i) =>
                        i === idx ? {...item, value: val} : item
                      );
                      updateStyleField({fibLevels: next});
                    }}
                    className="w-14 bg-transparent font-mono text-[11px] text-slate-100 outline-none"
                  />
                  <input
                    type="color"
                    value={lvl.color || currentColor}
                    onChange={(e) => {
                      const next = fibLevels.map((item, i) =>
                        i === idx ? {...item, color: e.target.value} : item
                      );
                      updateStyleField({fibLevels: next});
                    }}
                    className="w-4 h-4 bg-transparent cursor-pointer"
                  />
                </div>
              ))}

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.001"
                  value={newFibVal}
                  onChange={(e) => setNewFibVal(e.target.value)}
                  className="w-16 px-2 py-1 bg-[#040711] border border-[#1b294a] rounded font-mono text-[11px] text-slate-100"
                />
                <button
                  onClick={() => {
                    const num = Number(newFibVal);
                    if (!Number.isFinite(num)) return;
                    updateStyleField({
                      fibLevels: [...fibLevels, {value: num, enabled: true, color: currentColor}],
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#d4af37] text-[#040711] text-[11px] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t.drawingStudio.props.addLevel}</span>
                </button>
              </div>
            </>
          )}

          {isGann &&
            gannAngles.map((ang, idx) => (
              <div
                key={`${ang.ratio}-${idx}`}
                className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#040711] border border-[#1b294a]"
              >
                <input
                  type="checkbox"
                  checked={ang.enabled}
                  onChange={(e) => {
                    const next = gannAngles.map((item, i) =>
                      i === idx ? {...item, enabled: e.target.checked} : item
                    );
                    updateStyleField({gannAngles: next});
                  }}
                  className="accent-[#d4af37]"
                />
                <span className="font-mono text-[11px] text-slate-200">{ang.ratio}</span>
                <input
                  type="number"
                  step="0.05"
                  value={ang.slope}
                  onChange={(e) => {
                    const s = Number(e.target.value);
                    if (!Number.isFinite(s) || s <= 0) return;
                    const next = gannAngles.map((item, i) =>
                      i === idx ? {...item, slope: s} : item
                    );
                    updateStyleField({gannAngles: next});
                  }}
                  className="w-12 bg-transparent font-mono text-[11px] text-[#f3c64f] outline-none"
                />
                <input
                  type="color"
                  value={ang.color || currentColor}
                  onChange={(e) => {
                    const next = gannAngles.map((item, i) =>
                      i === idx ? {...item, color: e.target.value} : item
                    );
                    updateStyleField({gannAngles: next});
                  }}
                  className="w-4 h-4 bg-transparent cursor-pointer"
                />
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
