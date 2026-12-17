import React, {useState} from 'react';
import {RotateCcw, Save, Trash2, X} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  ChartAppearanceSettings,
  PriceScaleModeType,
  SavedChartLayout,
  SavedChartTemplate,
} from '../../types/market';

interface ChartSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChartAppearanceSettings;
  onUpdateSettings: (next: ChartAppearanceSettings) => void;
  onResetDefaults: () => void;
  savedLayouts: SavedChartLayout[];
  onSaveNamedLayout: (name: string) => void;
  onLoadLayout: (layout: SavedChartLayout) => void;
  onDeleteLayout: (id: string) => void;
  savedTemplates: SavedChartTemplate[];
  onSaveTemplate: (name: string) => void;
  onLoadTemplate: (tpl: SavedChartTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  t: TranslationDictionary;
}

export const ChartSettingsModal: React.FC<ChartSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetDefaults,
  savedLayouts,
  onSaveNamedLayout,
  onLoadLayout,
  onDeleteLayout,
  savedTemplates,
  onSaveTemplate,
  onLoadTemplate,
  onDeleteTemplate,
  t,
}) => {
  const [layoutName, setLayoutName] = useState('');
  const [templateName, setTemplateName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl bg-[#070d1c] border border-[#1b294a] rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[86vh]">
        <div className="px-5 py-3.5 border-b border-[#1b294a] flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-100">
            {t.settingsModal.title}
          </h3>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          {/* Candle, Canvas & Grid Colors */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>{t.settingsModal.upColor}</span>
                <input
                  type="color"
                  value={settings.upColor}
                  onChange={(e) => onUpdateSettings({...settings, upColor: e.target.value})}
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>{t.settingsModal.downColor}</span>
                <input
                  type="color"
                  value={settings.downColor}
                  onChange={(e) => onUpdateSettings({...settings, downColor: e.target.value})}
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>{t.settingsModal.backgroundColor}</span>
                <input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) =>
                    onUpdateSettings({...settings, backgroundColor: e.target.value})
                  }
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>{t.settingsModal.gridColor}</span>
                <input
                  type="color"
                  value={settings.gridColor}
                  onChange={(e) => onUpdateSettings({...settings, gridColor: e.target.value})}
                  className="w-7 h-7 bg-transparent cursor-pointer"
                />
              </label>
            </div>

            {/* Price Scale Mode & Session Opacity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>{t.settingsModal.priceScaleMode}</span>
                <select
                  value={settings.priceScaleMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      priceScaleMode: e.target.value as PriceScaleModeType,
                    })
                  }
                  className="bg-[#070d1c] border border-[#1b294a] rounded px-2 py-1 text-xs text-slate-100"
                >
                  <option value="normal">{t.settingsModal.scaleNormal}</option>
                  <option value="logarithmic">{t.settingsModal.scaleLog}</option>
                  <option value="percentage">{t.settingsModal.scalePercent}</option>
                </select>
              </label>

              <label className="flex items-center justify-between p-3 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200">
                <span>
                  {t.settingsModal.sessionOpacity} ({Math.round(settings.sessionOpacity * 100)}%)
                </span>
                <input
                  type="range"
                  min={10}
                  max={200}
                  value={Math.round(settings.sessionOpacity * 100)}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      sessionOpacity: Number(e.target.value) / 100,
                    })
                  }
                  className="w-24 accent-[#d4af37] cursor-pointer"
                />
              </label>
            </div>

            {/* Visibility & Scaling Switches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  ['showGrid', t.settingsModal.showGrid],
                  ['showVolume', t.settingsModal.showVolume],
                  ['showWatermark', t.settingsModal.showWatermark],
                  ['showLeftToolbar', t.settingsModal.showLeftToolbar],
                  ['showZoomBar', t.settingsModal.showZoomBar],
                  ['autoScale', t.settingsModal.autoScale],
                  ['reverseScrollZoom', t.settingsModal.reverseScrollZoom],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between px-3 py-2 bg-[#040711] border border-[#1b294a] rounded-md text-xs text-slate-200 cursor-pointer"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(e) => onUpdateSettings({...settings, [key]: e.target.checked})}
                    className="accent-[#d4af37] w-4 h-4"
                  />
                </label>
              ))}
            </div>

            <button
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#f3c64f] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.settingsModal.resetDefaults}</span>
            </button>
          </div>

          {/* Saved Chart Templates */}
          <div className="pt-4 border-t border-[#1b294a] space-y-3">
            <h4 className="text-xs font-semibold text-[#f3c64f]">
              {t.settingsModal.savedTemplates}
            </h4>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!templateName.trim()) return;
                onSaveTemplate(templateName.trim());
                setTemplateName('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={t.settingsModal.templateNamePlaceholder}
                className="flex-1 px-3 py-1.5 text-xs bg-[#040711] border border-[#1b294a] rounded text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded bg-[#d4af37] hover:bg-[#f3c64f] text-[#040711] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t.settingsModal.saveTemplate}</span>
              </button>
            </form>

            {savedTemplates.length > 0 && (
              <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-md overflow-hidden">
                {savedTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="px-3 py-2 flex items-center justify-between gap-2 text-xs bg-[#040711]"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-100 truncate">{tpl.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {tpl.chartType} · {tpl.chartSettings.priceScaleMode}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onLoadTemplate(tpl);
                          onClose();
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium rounded bg-[#111c36] text-[#f3c64f] hover:bg-[#1b294a] cursor-pointer"
                      >
                        {t.settingsModal.loadTemplate}
                      </button>
                      <button
                        onClick={() => onDeleteTemplate(tpl.id)}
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

          {/* Saved Chart Layouts */}
          <div className="pt-4 border-t border-[#1b294a] space-y-3">
            <h4 className="text-xs font-semibold text-slate-200">{t.toolbar.savedLayouts}</h4>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!layoutName.trim()) return;
                onSaveNamedLayout(layoutName.trim());
                setLayoutName('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={layoutName}
                onChange={(e) => setLayoutName(e.target.value)}
                placeholder={t.toolbar.layoutNamePlaceholder}
                className="flex-1 px-3 py-1.5 text-xs bg-[#040711] border border-[#1b294a] rounded text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded bg-[#111c36] border border-[#d4af37]/60 text-[#f3c64f] hover:bg-[#1b294a] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t.common.save}</span>
              </button>
            </form>

            {savedLayouts.length > 0 && (
              <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-md overflow-hidden">
                {savedLayouts.map((l) => (
                  <div
                    key={l.id}
                    className="px-3 py-2 flex items-center justify-between gap-2 text-xs bg-[#040711]"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-100 truncate">{l.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {l.symbol} · {l.timeframe} · {l.chartType}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onLoadLayout(l);
                          onClose();
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium rounded bg-[#111c36] text-[#f3c64f] hover:bg-[#1b294a] cursor-pointer"
                      >
                        {t.toolbar.loadLayout}
                      </button>
                      <button
                        onClick={() => onDeleteLayout(l.id)}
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
        </div>
      </div>
    </div>
  );
};
