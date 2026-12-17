import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  AlignJustify,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Box,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Circle,
  Compass,
  Crosshair,
  Dot,
  Eraser,
  Eye,
  EyeOff,
  Flag,
  GitBranch,
  Grid,
  Highlighter,
  History,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  Magnet,
  MapPin,
  MessageSquare,
  Minus,
  MousePointer,
  MoveVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Pen,
  Pencil,
  Plus,
  Ruler,
  Search,
  SeparatorVertical,
  Shapes,
  Signpost,
  Spline,
  Square,
  Star,
  StickyNote,
  Table as TableIcon,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  Triangle,
  Type,
  Unlock,
  Waves,
  X,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {DrawingCategoryId, DrawingToolType} from '../../types/market';
import {
  DRAWING_CATEGORY_ORDER,
  DRAWING_TOOLS,
  getToolMeta,
  getToolsForCategory,
} from './toolRegistry';

interface LeftDrawingToolbarProps {
  activeTool: DrawingToolType;
  onSelectTool: (tool: DrawingToolType) => void;
  favoriteTools: DrawingToolType[];
  onToggleFavoriteTool: (tool: DrawingToolType) => void;
  recentTools: DrawingToolType[];
  stayInDrawingMode: boolean;
  onToggleStayInDrawingMode: () => void;
  allLocked: boolean;
  onToggleLockAll: () => void;
  allHidden: boolean;
  onToggleHideAll: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClearDrawings: () => void;
  t: TranslationDictionary;
}

function getToolIcon(tool: DrawingToolType, className = 'w-4 h-4') {
  switch (tool) {
    case 'cursor':
      return <Crosshair className={className} />;
    case 'cursor_dot':
      return <Dot className={className} />;
    case 'cursor_arrow':
      return <MousePointer className={className} />;
    case 'eraser':
      return <Eraser className={className} />;
    case 'trendline':
    case 'info_line':
    case 'trend_angle':
      return <TrendingUp className={className} />;
    case 'ray':
    case 'arrow':
    case 'arrow_marker':
    case 'callout_arrow':
      return <ArrowUpRight className={className} />;
    case 'arrow_up':
      return <ArrowUp className={`${className} text-[#4ade80]`} />;
    case 'arrow_down':
      return <ArrowDown className={`${className} text-[#f87171]`} />;
    case 'extended_line':
      return <MoveVertical className={`${className} rotate-45`} />;
    case 'hline':
    case 'hray':
      return <Minus className={className} />;
    case 'vline':
      return <SeparatorVertical className={className} />;
    case 'cross_line':
      return <Plus className={className} />;
    case 'parallel_channel':
    case 'flat_top_channel':
    case 'flat_bottom_channel':
    case 'disjoint_channel':
      return <AlignJustify className={`${className} -rotate-12`} />;
    case 'regression_trend':
    case 'bars_pattern':
    case 'ghost_feed':
    case 'projection_tool':
      return <Activity className={className} />;
    case 'andrews_pitchfork':
    case 'schiff_pitchfork':
    case 'pitchfork':
    case 'modified_schiff_pitchfork':
    case 'inside_pitchfork':
    case 'fib_retracement':
    case 'fib_extension':
    case 'fib_channel':
    case 'fib_time_zone':
    case 'fib_speed_arc':
    case 'fib_trend_time':
    case 'fib_circles':
    case 'fib_spiral':
    case 'fib_time_projection':
    case 'fib_wedge':
    case 'pitchfan':
      return <GitBranch className={className} />;
    case 'gann_box':
    case 'gann_square':
    case 'gann_square_fixed':
      return <Box className={className} />;
    case 'gann_fan':
    case 'gann_angles':
      return <Compass className={className} />;
    case 'gann_grid':
      return <Grid className={className} />;
    case 'rectangle':
    case 'rotated_rectangle':
      return <Square className={className} />;
    case 'circle':
    case 'ellipse':
      return <Circle className={className} />;
    case 'triangle':
      return <Triangle className={className} />;
    case 'arc':
    case 'curve':
    case 'double_curve':
      return <Spline className={className} />;
    case 'polyline':
    case 'path':
      return <Shapes className={className} />;
    case 'brush':
      return <Pen className={className} />;
    case 'highlighter':
      return <Highlighter className={className} />;
    case 'buy_analysis':
      return <TrendingUp className={`${className} text-[#4ade80]`} />;
    case 'sell_analysis':
      return <TrendingDown className={`${className} text-[#f87171]`} />;
    case 'price_range':
    case 'date_range':
    case 'price_date_range':
      return <CalendarRange className={className} />;
    case 'measure':
      return <Ruler className={className} />;
    case 'text':
      return <Type className={className} />;
    case 'callout':
    case 'comment':
      return <MessageSquare className={className} />;
    case 'note':
    case 'price_note':
      return <StickyNote className={className} />;
    case 'price_label':
      return <Tag className={className} />;
    case 'pin':
    case 'marker':
      return <MapPin className={className} />;
    case 'table':
      return <TableIcon className={className} />;
    case 'signpost':
      return <Signpost className={className} />;
    case 'flag':
      return <Flag className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'idea':
      return <Lightbulb className={className} />;
    case 'elliott_impulse':
    case 'elliott_corrective':
    case 'elliott_abc':
    case 'elliott_triangle':
      return <Waves className={className} />;
    default:
      return <Pencil className={className} />;
  }
}

export const LeftDrawingToolbar: React.FC<LeftDrawingToolbarProps> = ({
  activeTool,
  onSelectTool,
  favoriteTools,
  onToggleFavoriteTool,
  recentTools,
  stayInDrawingMode,
  onToggleStayInDrawingMode,
  allLocked,
  onToggleLockAll,
  allHidden,
  onToggleHideAll,
  isCollapsed,
  onToggleCollapse,
  onClearDrawings,
  t,
}) => {
  const [flyout, setFlyout] = useState<
    {kind: 'category'; category: DrawingCategoryId} | {kind: 'search'} | {kind: 'favorites'} | null
  >(null);
  const [flyoutPos, setFlyoutPos] = useState<{top: number; left: number}>({top: 90, left: 54});
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedCats, setCollapsedCats] = useState<Record<string, boolean>>({});
  const [lastToolPerCat, setLastToolPerCat] = useState<Record<DrawingCategoryId, DrawingToolType>>({
    cursor: 'cursor',
    trend: 'trendline',
    channel: 'parallel_channel',
    pitchfork: 'pitchfork',
    fibonacci: 'fib_retracement',
    gann: 'gann_box',
    measurement: 'buy_analysis',
    shapes: 'rectangle',
    brush_arrow: 'brush',
    annotation: 'text',
    elliott: 'elliott_impulse',
  });

  const railRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const meta = getToolMeta(activeTool);
    setLastToolPerCat((prev) => ({...prev, [meta.category]: activeTool}));
  }, [activeTool]);

  useEffect(() => {
    if (!flyout) return;
    const onWinClick = () => setFlyout(null);
    window.addEventListener('click', onWinClick);
    return () => window.removeEventListener('click', onWinClick);
  }, [flyout]);

  const openAnchoredFlyout = (e: React.MouseEvent<HTMLElement>, next: typeof flyout) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const top = Math.max(12, Math.min(window.innerHeight - 380, rect.top));
    const left = Math.min(window.innerWidth - 280, rect.right + 6);
    setFlyoutPos({top, left});
    setFlyout((curr) => {
      if (
        curr &&
        next &&
        curr.kind === next.kind &&
        (curr.kind !== 'category' || (next.kind === 'category' && curr.category === next.category))
      ) {
        return null;
      }
      return next;
    });
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DRAWING_TOOLS;
    return DRAWING_TOOLS.filter((tool) => {
      const label = (t.drawingStudio.tools[tool.id] ?? tool.id).toLowerCase();
      const cat = t.drawingStudio.categories[tool.category].toLowerCase();
      return label.includes(q) || cat.includes(q) || tool.id.includes(q);
    });
  }, [searchQuery, t]);

  if (isCollapsed) {
    return (
      <div className="h-full min-h-0 bg-[#070d1c] border-r border-[#1b294a] flex flex-col items-center py-2 px-1 shrink-0">
        <button
          onClick={onToggleCollapse}
          title={t.drawingStudio.expandToolbar}
          aria-label={t.drawingStudio.expandToolbar}
          className="w-7 h-7 flex items-center justify-center rounded text-[#f3c64f] hover:bg-[#111c36] cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside
      ref={railRef}
      className="w-11 h-full min-h-0 shrink-0 bg-[#070d1c] border-r border-[#1b294a] flex flex-col items-center py-1.5 gap-1 select-none relative z-20"
    >
      {/* Search All Tools */}
      <button
        onClick={(e) => {
          setSearchQuery('');
          openAnchoredFlyout(e, {kind: 'search'});
        }}
        title={t.drawingStudio.searchPlaceholder}
        aria-label={t.drawingStudio.searchPlaceholder}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          flyout?.kind === 'search'
            ? 'bg-[#d4af37] text-[#040711]'
            : 'text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36]'
        }`}
      >
        <Search className="w-4 h-4" />
      </button>

      {/* Favorites & Recently Used Drawer */}
      <button
        onClick={(e) => openAnchoredFlyout(e, {kind: 'favorites'})}
        title={`${t.drawingStudio.favorites} & ${t.drawingStudio.recent}`}
        aria-label={t.drawingStudio.favorites}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          flyout?.kind === 'favorites'
            ? 'bg-[#d4af37] text-[#040711]'
            : 'text-slate-300 hover:text-[#f3c64f] hover:bg-[#111c36]'
        }`}
      >
        <Star className="w-4 h-4" />
      </button>

      <div className="w-6 h-px bg-[#1b294a] my-0.5" />

      {/* 11 Drawing Categories */}
      <div className="flex flex-col items-center gap-1 flex-1 min-h-0 overflow-y-auto w-full px-1">
        {DRAWING_CATEGORY_ORDER.map((cat) => {
          const catTools = getToolsForCategory(cat);
          const repTool = lastToolPerCat[cat] ?? catTools[0]?.id ?? 'cursor';
          const isCatActive = getToolMeta(activeTool).category === cat;
          const isFlyoutOpen = flyout?.kind === 'category' && flyout.category === cat;

          return (
            <div key={cat} className="relative group flex items-center w-full justify-center">
              <button
                onClick={(e) => openAnchoredFlyout(e, {kind: 'category', category: cat})}
                onDoubleClick={() => onSelectTool(repTool)}
                title={`${t.drawingStudio.categories[cat]} — ${t.drawingStudio.tools[repTool]}`}
                aria-label={t.drawingStudio.categories[cat]}
                className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer relative ${
                  isCatActive
                    ? 'bg-[#d4af37] text-[#040711]'
                    : isFlyoutOpen
                    ? 'bg-[#111c36] text-[#f3c64f]'
                    : 'text-slate-300 hover:text-white hover:bg-[#111c36]'
                }`}
              >
                {getToolIcon(repTool, 'w-4 h-4')}
                <span className="absolute right-0.5 bottom-0.5 w-1.5 h-1.5 border-r border-b border-current opacity-70" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="w-6 h-px bg-[#1b294a] my-0.5" />

      {/* Direct Quick Access: Long Position & Short Position */}
      <button
        onClick={() => onSelectTool('buy_analysis')}
        title={`${t.drawingStudio.tools.buy_analysis} (Alt+L)`}
        aria-label={t.drawingStudio.tools.buy_analysis}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          activeTool === 'buy_analysis'
            ? 'bg-[#16a34a] text-white shadow-sm'
            : 'text-[#4ade80] hover:bg-[#16a34a]/20'
        }`}
      >
        <TrendingUp className="w-4 h-4" />
      </button>

      <button
        onClick={() => onSelectTool('sell_analysis')}
        title={`${t.drawingStudio.tools.sell_analysis} (Alt+S)`}
        aria-label={t.drawingStudio.tools.sell_analysis}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          activeTool === 'sell_analysis'
            ? 'bg-[#dc2626] text-white shadow-sm'
            : 'text-[#f87171] hover:bg-[#dc2626]/20'
        }`}
      >
        <TrendingDown className="w-4 h-4" />
      </button>

      <div className="w-6 h-px bg-[#1b294a] my-0.5" />

      {/* Quick Global Actions: Stay in Drawing / Lock All / Hide All */}
      <button
        onClick={onToggleStayInDrawingMode}
        title={t.drawingStudio.actions.stayInDrawing}
        aria-label={t.drawingStudio.actions.stayInDrawing}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          stayInDrawingMode
            ? 'bg-[#d4af37] text-[#040711]'
            : 'text-slate-400 hover:text-[#f3c64f] hover:bg-[#111c36]'
        }`}
      >
        <Magnet className="w-4 h-4" />
      </button>

      <button
        onClick={onToggleLockAll}
        title={allLocked ? t.drawingStudio.actions.unlockAll : t.drawingStudio.actions.lockAll}
        aria-label={t.drawingStudio.actions.lockAll}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          allLocked
            ? 'bg-[#d4af37] text-[#040711]'
            : 'text-slate-400 hover:text-[#f3c64f] hover:bg-[#111c36]'
        }`}
      >
        {allLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
      </button>

      <button
        onClick={onToggleHideAll}
        title={allHidden ? t.drawingStudio.actions.showAll : t.drawingStudio.actions.hideAll}
        aria-label={t.drawingStudio.actions.hideAll}
        className={`w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
          allHidden
            ? 'bg-[#d4af37] text-[#040711]'
            : 'text-slate-400 hover:text-[#f3c64f] hover:bg-[#111c36]'
        }`}
      >
        {allHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>

      {/* Clear All Drawings on Symbol */}
      <button
        onClick={onClearDrawings}
        title={t.chart.tools.clearDrawings}
        aria-label={t.chart.tools.clearDrawings}
        className="w-8 h-8 flex items-center justify-center rounded text-slate-400 hover:text-[#f87171] hover:bg-[#111c36] transition-colors cursor-pointer"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* Collapse Toolbar */}
      <button
        onClick={onToggleCollapse}
        title={t.drawingStudio.collapseToolbar}
        aria-label={t.drawingStudio.collapseToolbar}
        className="w-8 h-8 flex items-center justify-center rounded text-slate-400 hover:text-[#f3c64f] hover:bg-[#111c36] transition-colors cursor-pointer"
      >
        <PanelLeftClose className="w-4 h-4" />
      </button>

      {/* Fixed Flyout Menus */}
      {flyout?.kind === 'category' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: flyoutPos.top, left: flyoutPos.left}}
          className="fixed z-50 w-68 max-h-[78vh] overflow-y-auto bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl p-1.5"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-display font-bold text-[#f3c64f] border-b border-[#1b294a] mb-1 flex items-center justify-between">
            <span>{t.drawingStudio.categories[flyout.category]}</span>
            <button
              onClick={() => setFlyout(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {getToolsForCategory(flyout.category).map((tool) => {
              const isSelected = activeTool === tool.id;
              const isFav = favoriteTools.includes(tool.id);
              return (
                <div
                  key={`${flyout.category}-${tool.id}`}
                  className={`flex items-center justify-between gap-1 rounded px-2 py-1.5 transition-colors ${
                    isSelected
                      ? 'bg-[#d4af37] text-[#040711] font-semibold'
                      : 'text-slate-200 hover:bg-[#111c36]'
                  }`}
                >
                  <button
                    onClick={() => {
                      onSelectTool(tool.id);
                      setFlyout(null);
                    }}
                    className="flex items-center gap-2.5 flex-1 text-left text-xs min-w-0 cursor-pointer"
                  >
                    {getToolIcon(tool.id, 'w-3.5 h-3.5 shrink-0')}
                    <span className="truncate">{t.drawingStudio.tools[tool.id]}</span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {tool.shortcut && (
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-[#040711]/75' : 'text-slate-500'
                        }`}
                      >
                        {tool.shortcut}
                      </span>
                    )}
                    {tool.category !== 'cursor' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavoriteTool(tool.id);
                        }}
                        title={t.drawingStudio.favorites}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-3 h-3 ${
                            isFav
                              ? isSelected
                                ? 'fill-[#040711] text-[#040711]'
                                : 'fill-[#f3c64f] text-[#f3c64f]'
                              : 'text-slate-500 hover:text-[#f3c64f]'
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {flyout.category === 'cursor' && (
            <div className="mt-1.5 pt-1.5 border-t border-[#1b294a] space-y-1">
              <button
                onClick={() => {
                  onToggleStayInDrawingMode();
                  setFlyout(null);
                }}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${
                  stayInDrawingMode
                    ? 'bg-[#d4af37]/20 text-[#f3c64f] font-semibold'
                    : 'text-slate-200 hover:bg-[#111c36]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Magnet className="w-3.5 h-3.5" />
                  <span>{t.drawingStudio.actions.stayInDrawing}</span>
                </span>
                <span className="text-[10px] font-mono">
                  {stayInDrawingMode ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                onClick={() => {
                  onToggleLockAll();
                  setFlyout(null);
                }}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${
                  allLocked
                    ? 'bg-[#d4af37]/20 text-[#f3c64f] font-semibold'
                    : 'text-slate-200 hover:bg-[#111c36]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {allLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>
                    {allLocked ? t.drawingStudio.actions.unlockAll : t.drawingStudio.actions.lockAll}
                  </span>
                </span>
              </button>

              <button
                onClick={() => {
                  onToggleHideAll();
                  setFlyout(null);
                }}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${
                  allHidden
                    ? 'bg-[#d4af37]/20 text-[#f3c64f] font-semibold'
                    : 'text-slate-200 hover:bg-[#111c36]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {allHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {allHidden ? t.drawingStudio.actions.showAll : t.drawingStudio.actions.hideAll}
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {flyout?.kind === 'search' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: Math.max(12, flyoutPos.top), left: flyoutPos.left}}
          className="fixed z-50 w-72 max-h-[78vh] flex flex-col bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl overflow-hidden"
        >
          <div className="p-2 border-b border-[#1b294a] flex items-center gap-2 bg-[#040711]">
            <Search className="w-3.5 h-3.5 text-[#f3c64f] shrink-0" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.drawingStudio.searchPlaceholder}
              className="flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 outline-none"
            />
            <button
              onClick={() => setFlyout(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-1.5 space-y-2">
            {DRAWING_CATEGORY_ORDER.map((cat) => {
              const items = filteredTools.filter((x) => x.category === cat);
              if (items.length === 0) return null;
              const isCatCollapsed = collapsedCats[cat] && !searchQuery.trim();
              return (
                <div key={cat}>
                  <button
                    onClick={() => setCollapsedCats((prev) => ({...prev, [cat]: !prev[cat]}))}
                    className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-display font-semibold text-[#f3c64f] hover:bg-[#111c36] rounded cursor-pointer"
                  >
                    <span>{t.drawingStudio.categories[cat]}</span>
                    {isCatCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {!isCatCollapsed && (
                    <div className="space-y-0.5 mt-0.5">
                      {items.map((tool) => {
                        const isSelected = activeTool === tool.id;
                        const isFav = favoriteTools.includes(tool.id);
                        return (
                          <div
                            key={tool.id}
                            className={`flex items-center justify-between rounded px-2 py-1 text-xs ${
                              isSelected
                                ? 'bg-[#d4af37] text-[#040711] font-semibold'
                                : 'text-slate-200 hover:bg-[#111c36]'
                            }`}
                          >
                            <button
                              onClick={() => {
                                onSelectTool(tool.id);
                                setFlyout(null);
                              }}
                              className="flex items-center gap-2 flex-1 text-left min-w-0 cursor-pointer"
                            >
                              {getToolIcon(tool.id, 'w-3.5 h-3.5 shrink-0')}
                              <span className="truncate">{t.drawingStudio.tools[tool.id]}</span>
                            </button>
                            <button
                              onClick={() => onToggleFavoriteTool(tool.id)}
                              className="p-0.5 cursor-pointer"
                            >
                              <Star
                                className={`w-3 h-3 ${
                                  isFav
                                    ? 'fill-[#f3c64f] text-[#f3c64f]'
                                    : 'text-slate-500 hover:text-[#f3c64f]'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {flyout?.kind === 'favorites' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{top: flyoutPos.top, left: flyoutPos.left}}
          className="fixed z-50 w-64 max-h-[75vh] overflow-y-auto bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl p-2 space-y-3"
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-display font-bold text-[#f3c64f] mb-1">
              <span className="flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" />
                {t.drawingStudio.favorites}
              </span>
              <button
                onClick={() => setFlyout(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {favoriteTools.length === 0 ? (
              <p className="text-[11px] text-slate-400 px-1 py-1">—</p>
            ) : (
              <div className="space-y-0.5">
                {favoriteTools.map((toolId) => (
                  <button
                    key={toolId}
                    onClick={() => {
                      onSelectTool(toolId);
                      setFlyout(null);
                    }}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs cursor-pointer ${
                      activeTool === toolId
                        ? 'bg-[#d4af37] text-[#040711] font-semibold'
                        : 'text-slate-200 hover:bg-[#111c36]'
                    }`}
                  >
                    {getToolIcon(toolId, 'w-3.5 h-3.5 shrink-0')}
                    <span className="truncate">{t.drawingStudio.tools[toolId]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#1b294a]">
            <div className="flex items-center gap-1.5 text-[11px] font-display font-bold text-slate-300 mb-1">
              <History className="w-3.5 h-3.5 text-[#f3c64f]" />
              <span>{t.drawingStudio.recent}</span>
            </div>
            {recentTools.length === 0 ? (
              <p className="text-[11px] text-slate-400 px-1 py-1">—</p>
            ) : (
              <div className="space-y-0.5">
                {recentTools.map((toolId) => (
                  <button
                    key={toolId}
                    onClick={() => {
                      onSelectTool(toolId);
                      setFlyout(null);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-slate-200 hover:bg-[#111c36] cursor-pointer"
                  >
                    {getToolIcon(toolId, 'w-3.5 h-3.5 shrink-0')}
                    <span className="truncate">{t.drawingStudio.tools[toolId]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
