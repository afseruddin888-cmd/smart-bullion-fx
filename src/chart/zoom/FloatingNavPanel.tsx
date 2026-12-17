import React, {useEffect, useRef, useState} from 'react';
import {
  Compass,
  GripHorizontal,
  Hand,
  Maximize,
  Maximize2,
  Minimize,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';

interface FloatingNavPanelProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  autoScale: boolean;
  panMode: boolean;
  isFullscreen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitChart: () => void;
  onToggleAutoScale: () => void;
  onResetView: () => void;
  onTogglePanMode: () => void;
  onToggleFullscreen: () => void;
  t: TranslationDictionary;
}

const POS_STORAGE_KEY = 'sbfx_floating_nav_pos';
const MIN_STORAGE_KEY = 'sbfx_floating_nav_min';

export const FloatingNavPanel: React.FC<FloatingNavPanelProps> = ({
  containerRef,
  autoScale,
  panMode,
  isFullscreen,
  onZoomIn,
  onZoomOut,
  onFitChart,
  onToggleAutoScale,
  onResetView,
  onTogglePanMode,
  onToggleFullscreen,
  t,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [minimized, setMinimized] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(MIN_STORAGE_KEY);
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });

  // Offset relative to bottom-right anchor so resizing keeps it comfortably positioned
  const [pos, setPos] = useState<{x: number; y: number} | null>(() => {
    try {
      const raw = localStorage.getItem(POS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {x: number; y: number};
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MIN_STORAGE_KEY, String(minimized));
    } catch {
      // ignore
    }
  }, [minimized]);

  useEffect(() => {
    if (!pos) return;
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(pos));
    } catch {
      // ignore
    }
  }, [pos]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const container = containerRef.current;
    const panel = panelRef.current;
    if (!container || !panel) return;

    const cRect = container.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const origLeft = pRect.left - cRect.left;
    const origTop = pRect.top - cRect.top;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origLeft,
      origTop,
    };

    const onMove = (ev: PointerEvent) => {
      if (!dragRef.current || !containerRef.current || !panelRef.current) return;
      const c = containerRef.current.getBoundingClientRect();
      const p = panelRef.current.getBoundingClientRect();
      const maxX = Math.max(8, c.width - p.width - 74);
      const maxY = Math.max(8, c.height - p.height - 34);
      const nextX = Math.max(
        8,
        Math.min(maxX, dragRef.current.origLeft + (ev.clientX - dragRef.current.startX))
      );
      const nextY = Math.max(
        8,
        Math.min(maxY, dragRef.current.origTop + (ev.clientY - dragRef.current.startY))
      );
      setPos({x: nextX, y: nextY});
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const positionStyle: React.CSSProperties = pos
    ? {left: `${pos.x}px`, top: `${pos.y}px`}
    : {right: '78px', bottom: '38px'};

  return (
    <div
      ref={panelRef}
      style={positionStyle}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="pointer-events-auto absolute z-30 select-none bg-[#070d1c]/95 backdrop-blur-sm border border-[#1b294a] rounded-lg shadow-2xl text-[11px]"
    >
      {/* Drag Header */}
      <div
        onPointerDown={handleDragStart}
        className="flex items-center justify-between gap-2 px-2 py-1 border-b border-[#1b294a]/80 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-1 text-[#f3c64f]">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-400" />
          {!minimized && (
            <span className="font-display font-semibold text-[10px] tracking-wide">
              {t.zoom.navTitle}
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setMinimized((v) => !v);
          }}
          title={minimized ? t.zoom.expandPanel : t.zoom.minimizePanel}
          aria-label={minimized ? t.zoom.expandPanel : t.zoom.minimizePanel}
          className="p-0.5 text-slate-400 hover:text-[#f3c64f] cursor-pointer"
        >
          {minimized ? <Compass className="w-3.5 h-3.5" /> : <Minimize2 className="w-3 h-3" />}
        </button>
      </div>

      {/* Controls */}
      {!minimized && (
        <div className="flex flex-wrap items-center gap-1 p-1.5">
          <button
            onClick={onZoomIn}
            title={t.zoom.zoomIn}
            aria-label={t.zoom.zoomIn}
            className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37]/60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onZoomOut}
            title={t.zoom.zoomOut}
            aria-label={t.zoom.zoomOut}
            className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37]/60 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onTogglePanMode}
            title={t.zoom.panMode}
            aria-label={t.zoom.panMode}
            className={`w-7 h-7 flex items-center justify-center rounded border cursor-pointer ${
              panMode
                ? 'bg-[#d4af37] text-[#040711] border-[#d4af37]'
                : 'bg-[#040711] text-slate-200 border-[#1b294a] hover:text-[#f3c64f]'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onFitChart}
            title={t.zoom.fitAllData}
            aria-label={t.zoom.fitAllData}
            className="h-7 px-2 flex items-center gap-1 rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37]/60 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span className="hidden sm:inline font-medium">Fit</span>
          </button>

          <button
            onClick={onToggleAutoScale}
            title={t.zoom.autoScale}
            aria-label={t.zoom.autoScale}
            className={`h-7 px-2 rounded font-mono font-semibold border cursor-pointer ${
              autoScale
                ? 'bg-[#d4af37] text-[#040711] border-[#d4af37]'
                : 'bg-[#040711] text-slate-200 border-[#1b294a] hover:text-white'
            }`}
          >
            Auto
          </button>

          <button
            onClick={onResetView}
            title={t.zoom.restoreDefault}
            aria-label={t.zoom.restoreDefault}
            className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37]/60 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleFullscreen}
            title={t.zoom.fullscreen}
            aria-label={t.zoom.fullscreen}
            className="w-7 h-7 flex items-center justify-center rounded bg-[#040711] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37]/60 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize className="w-3.5 h-3.5 text-[#f3c64f]" />
            ) : (
              <Maximize className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
};
