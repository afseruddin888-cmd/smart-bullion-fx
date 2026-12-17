import React, {useEffect} from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  SlidersHorizontal,
  Trash2,
  Unlock,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {ChartDrawing} from '../../types/market';

interface DrawingContextMenuProps {
  x: number;
  y: number;
  drawing: ChartDrawing | null;
  hasAnyDrawings: boolean;
  onClose: () => void;
  onEdit: (drawing: ChartDrawing) => void;
  onDuplicate: (drawing: ChartDrawing) => void;
  onToggleLock: (drawing: ChartDrawing) => void;
  onToggleHide: (drawing: ChartDrawing) => void;
  onBringForward: (id: string) => void;
  onSendBackward: (id: string) => void;
  onDeleteSelected: (id: string) => void;
  onDeleteAll: () => void;
  t: TranslationDictionary;
}

export const DrawingContextMenu: React.FC<DrawingContextMenuProps> = ({
  x,
  y,
  drawing,
  hasAnyDrawings,
  onClose,
  onEdit,
  onDuplicate,
  onToggleLock,
  onToggleHide,
  onBringForward,
  onSendBackward,
  onDeleteSelected,
  onDeleteAll,
  t,
}) => {
  useEffect(() => {
    const close = () => onClose();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const left = Math.min(window.innerWidth - 224, Math.max(8, x));
  const top = Math.min(window.innerHeight - 320, Math.max(8, y));

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      style={{left, top}}
      className="fixed z-50 w-52 bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl p-1 text-xs text-slate-200"
    >
      {drawing && (
        <>
          <button
            onClick={() => {
              onEdit(drawing);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#f3c64f]" />
            <span>{t.drawingStudio.contextMenu.editDrawing}</span>
          </button>

          <button
            onClick={() => {
              onDuplicate(drawing);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.drawingStudio.contextMenu.duplicate}</span>
          </button>

          <button
            onClick={() => {
              onToggleLock(drawing);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            {drawing.locked ? (
              <Unlock className="w-3.5 h-3.5 text-[#f3c64f]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>
              {drawing.locked
                ? t.drawingStudio.contextMenu.unlock
                : t.drawingStudio.contextMenu.lock}
            </span>
          </button>

          <button
            onClick={() => {
              onToggleHide(drawing);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            {drawing.hidden ? (
              <Eye className="w-3.5 h-3.5 text-[#f3c64f]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>
              {drawing.hidden
                ? t.drawingStudio.contextMenu.show
                : t.drawingStudio.contextMenu.hide}
            </span>
          </button>

          <div className="my-1 border-t border-[#1b294a]" />

          <button
            onClick={() => {
              onBringForward(drawing.id);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            <ArrowUpToLine className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.drawingStudio.contextMenu.bringForward}</span>
          </button>

          <button
            onClick={() => {
              onSendBackward(drawing.id);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.drawingStudio.contextMenu.sendBackward}</span>
          </button>

          <button
            onClick={() => {
              onEdit(drawing);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#111c36] text-left cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#f3c64f]" />
            <span>{t.drawingStudio.contextMenu.properties}</span>
          </button>

          <div className="my-1 border-t border-[#1b294a]" />

          <button
            onClick={() => {
              onDeleteSelected(drawing.id);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#dc2626]/20 text-[#f87171] text-left cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.drawingStudio.contextMenu.deleteSelected}</span>
          </button>
        </>
      )}

      {hasAnyDrawings && (
        <button
          onClick={() => {
            onDeleteAll();
            onClose();
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#dc2626]/20 text-[#f87171] text-left cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t.drawingStudio.contextMenu.deleteAll}</span>
        </button>
      )}
    </div>
  );
};
