import React, {useEffect, useState} from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  ChevronUp,
  Crosshair,
  Hand,
  Maximize,
  Maximize2,
  Minimize,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';

interface ChartZoomBarProps {
  autoScale: boolean;
  panMode: boolean;
  isFullscreen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onHorzZoomIn: () => void;
  onHorzZoomOut: () => void;
  onVertZoomIn: () => void;
  onVertZoomOut: () => void;
  onTogglePanMode: () => void;
  onToggleAutoScale: () => void;
  onFitAllData: () => void;
  onFitVisibleData: () => void;
  onFitPriceScale: () => void;
  onCenterCurrentPrice: () => void;
  onResetZoom: () => void;
  onRestoreDefaultView: () => void;
  onToggleFullscreen: () => void;
  t: TranslationDictionary;
}

export const ChartZoomBar: React.FC<ChartZoomBarProps> = ({
  autoScale,
  panMode,
  isFullscreen,
  onZoomIn,
  onZoomOut,
  onHorzZoomIn,
  onHorzZoomOut,
  onVertZoomIn,
  onVertZoomOut,
  onTogglePanMode,
  onToggleAutoScale,
  onFitAllData,
  onFitVisibleData,
  onFitPriceScale,
  onCenterCurrentPrice,
  onResetZoom,
  onRestoreDefaultView,
  onToggleFullscreen,
  t,
}) => {
  const [fitMenuOpen, setFitMenuOpen] = useState(false);

  useEffect(() => {
    if (!fitMenuOpen) return;
    const close = () => setFitMenuOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [fitMenuOpen]);

  return (
    <div className="shrink-0 bg-[#070d1c] border-t border-[#1b294a] px-2.5 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] select-none relative z-20">
      {/* Left: Zoom & Axis Controls */}
      <div className="flex flex-wrap items-center gap-1">
        {/* General Zoom + / - */}
        <div className="flex items-center bg-[#040711] border border-[#1b294a] rounded overflow-hidden">
          <button
            onClick={onZoomOut}
            title={t.zoom.zoomOut}
            aria-label={t.zoom.zoomOut}
            className="px-2 py-1 text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onZoomIn}
            title={t.zoom.zoomIn}
            aria-label={t.zoom.zoomIn}
            className="px-2 py-1 text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] border-l border-[#1b294a] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Horizontal Time-Axis Zoom */}
        <div className="flex items-center bg-[#040711] border border-[#1b294a] rounded overflow-hidden">
          <span className="px-1.5 text-slate-500 flex items-center" title="Horizontal Zoom">
            <ArrowLeftRight className="w-3 h-3" />
          </span>
          <button
            onClick={onHorzZoomOut}
            title={t.zoom.horzZoomOut}
            className="px-1.5 py-1 font-mono text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] border-l border-[#1b294a] cursor-pointer"
          >
            -
          </button>
          <button
            onClick={onHorzZoomIn}
            title={t.zoom.horzZoomIn}
            className="px-1.5 py-1 font-mono text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] border-l border-[#1b294a] cursor-pointer"
          >
            +
          </button>
        </div>

        {/* Vertical Price-Axis Zoom */}
        <div className="flex items-center bg-[#040711] border border-[#1b294a] rounded overflow-hidden">
          <span className="px-1.5 text-slate-500 flex items-center" title="Vertical Zoom">
            <ArrowUpDown className="w-3 h-3" />
          </span>
          <button
            onClick={onVertZoomOut}
            title={t.zoom.vertZoomOut}
            className="px-1.5 py-1 font-mono text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] border-l border-[#1b294a] cursor-pointer"
          >
            -
          </button>
          <button
            onClick={onVertZoomIn}
            title={t.zoom.vertZoomIn}
            className="px-1.5 py-1 font-mono text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36] border-l border-[#1b294a] cursor-pointer"
          >
            +
          </button>
        </div>

        {/* Pan Mode Toggle */}
        <button
          onClick={onTogglePanMode}
          title={t.zoom.panMode}
          aria-label={t.zoom.panMode}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer ${
            panMode
              ? 'bg-[#d4af37] text-[#040711] border-[#d4af37] font-semibold'
              : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:text-[#f3c64f] hover:border-[#d4af37]/50'
          }`}
        >
          <Hand className="w-3 h-3" />
          <span className="hidden md:inline">{t.zoom.panMode}</span>
        </button>

        {/* Center Current Price */}
        <button
          onClick={onCenterCurrentPrice}
          title={t.zoom.centerPrice}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] hover:border-[#d4af37]/50 cursor-pointer"
        >
          <Crosshair className="w-3 h-3" />
          <span className="hidden md:inline">{t.zoom.centerPrice}</span>
        </button>

        {/* Fit All Data + Fit Options Menu */}
        <div className="relative flex items-center">
          <button
            onClick={onFitAllData}
            title={t.zoom.fitAllData}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-l bg-[#111c36] border border-[#1b294a] text-[#f3c64f] font-medium hover:bg-[#1b294a] cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{t.zoom.fitAllData}</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setFitMenuOpen((v) => !v);
            }}
            title={t.zoom.fitMenu}
            aria-label={t.zoom.fitMenu}
            className="px-1.5 py-1 rounded-r bg-[#111c36] border border-l-0 border-[#1b294a] text-slate-300 hover:text-[#f3c64f] hover:bg-[#1b294a] cursor-pointer"
          >
            <ChevronUp className="w-3 h-3" />
          </button>

          {fitMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-full left-0 mb-1.5 w-48 bg-[#0c1428] border border-[#1b294a] rounded-lg shadow-2xl p-1 z-50 space-y-0.5"
            >
              <button
                onClick={() => {
                  onFitAllData();
                  setFitMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs text-slate-100 hover:bg-[#111c36] cursor-pointer"
              >
                {t.zoom.fitAllData}
              </button>
              <button
                onClick={() => {
                  onFitVisibleData();
                  setFitMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs text-slate-100 hover:bg-[#111c36] cursor-pointer"
              >
                {t.zoom.fitVisibleData}
              </button>
              <button
                onClick={() => {
                  onFitPriceScale();
                  setFitMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs text-slate-100 hover:bg-[#111c36] cursor-pointer"
              >
                {t.zoom.fitPriceScale}
              </button>
              <div className="h-px bg-[#1b294a] my-0.5" />
              <button
                onClick={() => {
                  onRestoreDefaultView();
                  setFitMenuOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs text-[#f3c64f] hover:bg-[#111c36] cursor-pointer"
              >
                {t.zoom.restoreDefault}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Mouse Hint, Auto Scale, Reset Zoom, Fullscreen */}
      <div className="flex items-center gap-1.5">
        <span className="hidden xl:inline text-[10px] text-slate-500 mr-1">
          {t.zoom.mouseHelp}
        </span>

        <button
          onClick={onToggleAutoScale}
          title={t.zoom.autoScale}
          className={`px-2 py-1 rounded font-mono font-semibold border cursor-pointer ${
            autoScale
              ? 'bg-[#d4af37] text-[#040711] border-[#d4af37]'
              : 'bg-[#040711] text-slate-300 border-[#1b294a] hover:text-white'
          }`}
        >
          Auto
        </button>

        <button
          onClick={onResetZoom}
          title={t.zoom.resetZoom}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">{t.zoom.resetZoom}</span>
        </button>

        <button
          onClick={onToggleFullscreen}
          title={t.zoom.fullscreen}
          className="p-1.5 rounded bg-[#040711] border border-[#1b294a] text-slate-300 hover:text-[#f3c64f] cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize className="w-3.5 h-3.5 text-[#f3c64f]" />
          ) : (
            <Maximize className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
