import type {TranslationDictionary} from '../../i18n/en';
import type {
  ChartDrawing,
  DrawingCategoryId,
  DrawingStyleConfig,
  DrawingToolType,
  FibLevelConfig,
  GannAngleConfig,
  VectorDrawingType,
} from '../../types/market';

export type ToolPointMode = '0' | '1' | '2' | '3' | '4' | '6' | 'polyline' | 'freehand';

export interface DrawingToolMeta {
  id: DrawingToolType;
  category: DrawingCategoryId;
  pointMode: ToolPointMode;
  shortcut?: string;
}

export const DEFAULT_FIB_LEVELS: FibLevelConfig[] = [
  {value: 0, enabled: true, color: '#94a3b8'},
  {value: 0.236, enabled: true, color: '#f87171'},
  {value: 0.382, enabled: true, color: '#fb923c'},
  {value: 0.5, enabled: true, color: '#f3c64f'},
  {value: 0.618, enabled: true, color: '#4ade80'},
  {value: 0.786, enabled: true, color: '#38bdf8'},
  {value: 1, enabled: true, color: '#94a3b8'},
  {value: 1.272, enabled: false, color: '#a855f7'},
  {value: 1.618, enabled: true, color: '#c084fc'},
];

export const DEFAULT_FIB_EXTENSION_LEVELS: FibLevelConfig[] = [
  {value: 0, enabled: true, color: '#94a3b8'},
  {value: 0.382, enabled: true, color: '#fb923c'},
  {value: 0.5, enabled: true, color: '#f3c64f'},
  {value: 0.618, enabled: true, color: '#4ade80'},
  {value: 1, enabled: true, color: '#38bdf8'},
  {value: 1.272, enabled: true, color: '#a855f7'},
  {value: 1.618, enabled: true, color: '#f3c64f'},
  {value: 2.618, enabled: true, color: '#f87171'},
];

export const DEFAULT_GANN_ANGLES: GannAngleConfig[] = [
  {ratio: '8x1', slope: 8, enabled: false, color: '#94a3b8'},
  {ratio: '4x1', slope: 4, enabled: true, color: '#38bdf8'},
  {ratio: '3x1', slope: 3, enabled: true, color: '#60a5fa'},
  {ratio: '2x1', slope: 2, enabled: true, color: '#4ade80'},
  {ratio: '1x1', slope: 1, enabled: true, color: '#f3c64f'},
  {ratio: '1x2', slope: 0.5, enabled: true, color: '#fb923c'},
  {ratio: '1x3', slope: 0.333, enabled: true, color: '#f87171'},
  {ratio: '1x4', slope: 0.25, enabled: true, color: '#c084fc'},
  {ratio: '1x8', slope: 0.125, enabled: false, color: '#94a3b8'},
];

export const DEFAULT_DRAWING_STYLE: DrawingStyleConfig = {
  color: '#f3c64f',
  bgColor: '#d4af37',
  lineWidth: 1.75,
  lineStyle: 'solid',
  fillOpacity: 0.14,
  extendLeft: false,
  extendRight: false,
  fibLevels: DEFAULT_FIB_LEVELS,
  gannAngles: DEFAULT_GANN_ANGLES,
};

export const DRAWING_CATEGORY_ORDER: DrawingCategoryId[] = [
  'cursor',
  'trend',
  'channel',
  'pitchfork',
  'fibonacci',
  'gann',
  'measurement',
  'shapes',
  'brush_arrow',
  'annotation',
  'elliott',
];

export const DRAWING_TOOLS: DrawingToolMeta[] = [
  // 1. Cursor Tools (4)
  {id: 'cursor', category: 'cursor', pointMode: '0', shortcut: 'Esc'},
  {id: 'cursor_dot', category: 'cursor', pointMode: '0'},
  {id: 'cursor_arrow', category: 'cursor', pointMode: '0'},
  {id: 'eraser', category: 'cursor', pointMode: '0', shortcut: 'Alt+E'},

  // 2. Trend Line Tools (9)
  {id: 'trendline', category: 'trend', pointMode: '2', shortcut: 'Alt+T'},
  {id: 'ray', category: 'trend', pointMode: '2'},
  {id: 'info_line', category: 'trend', pointMode: '2'},
  {id: 'extended_line', category: 'trend', pointMode: '2'},
  {id: 'trend_angle', category: 'trend', pointMode: '2'},
  {id: 'hline', category: 'trend', pointMode: '1', shortcut: 'Alt+H'},
  {id: 'hray', category: 'trend', pointMode: '1'},
  {id: 'vline', category: 'trend', pointMode: '1', shortcut: 'Alt+V'},
  {id: 'cross_line', category: 'trend', pointMode: '1', shortcut: 'Alt+C'},

  // 3. Channel Tools (7)
  {id: 'parallel_channel', category: 'channel', pointMode: '3'},
  {id: 'regression_trend', category: 'channel', pointMode: '2'},
  {id: 'flat_top_channel', category: 'channel', pointMode: '3'},
  {id: 'flat_bottom_channel', category: 'channel', pointMode: '3'},
  {id: 'disjoint_channel', category: 'channel', pointMode: '3'},
  {id: 'andrews_pitchfork', category: 'channel', pointMode: '3'},
  {id: 'schiff_pitchfork', category: 'channel', pointMode: '3'},

  // 4. Pitchfork Tools (3 unique + schiff_pitchfork cross-listed in toolbar)
  {id: 'pitchfork', category: 'pitchfork', pointMode: '3'},
  {id: 'modified_schiff_pitchfork', category: 'pitchfork', pointMode: '3'},
  {id: 'inside_pitchfork', category: 'pitchfork', pointMode: '3'},

  // 5. Fibonacci Tools (11)
  {id: 'fib_retracement', category: 'fibonacci', pointMode: '2', shortcut: 'Alt+F'},
  {id: 'fib_extension', category: 'fibonacci', pointMode: '3'},
  {id: 'fib_channel', category: 'fibonacci', pointMode: '3'},
  {id: 'fib_time_zone', category: 'fibonacci', pointMode: '2'},
  {id: 'fib_speed_arc', category: 'fibonacci', pointMode: '2'},
  {id: 'fib_trend_time', category: 'fibonacci', pointMode: '3'},
  {id: 'fib_circles', category: 'fibonacci', pointMode: '2'},
  {id: 'fib_spiral', category: 'fibonacci', pointMode: '2'},
  {id: 'fib_time_projection', category: 'fibonacci', pointMode: '3'},
  {id: 'fib_wedge', category: 'fibonacci', pointMode: '3'},
  {id: 'pitchfan', category: 'fibonacci', pointMode: '3'},

  // 6. Gann Tools (6)
  {id: 'gann_box', category: 'gann', pointMode: '2', shortcut: 'Alt+G'},
  {id: 'gann_square_fixed', category: 'gann', pointMode: '2'},
  {id: 'gann_square', category: 'gann', pointMode: '2'},
  {id: 'gann_fan', category: 'gann', pointMode: '2'},
  {id: 'gann_grid', category: 'gann', pointMode: '2'},
  {id: 'gann_angles', category: 'gann', pointMode: '2'},

  // 7. Measurement & Position Tools (9)
  {id: 'buy_analysis', category: 'measurement', pointMode: '1', shortcut: 'Alt+L'},
  {id: 'sell_analysis', category: 'measurement', pointMode: '1', shortcut: 'Alt+S'},
  {id: 'price_range', category: 'measurement', pointMode: '2'},
  {id: 'date_range', category: 'measurement', pointMode: '2'},
  {id: 'price_date_range', category: 'measurement', pointMode: '2'},
  {id: 'bars_pattern', category: 'measurement', pointMode: '2'},
  {id: 'ghost_feed', category: 'measurement', pointMode: '2'},
  {id: 'projection_tool', category: 'measurement', pointMode: '3'},
  {id: 'measure', category: 'measurement', pointMode: '2', shortcut: 'Alt+M'},

  // 8. Geometric Shapes (10)
  {id: 'rectangle', category: 'shapes', pointMode: '2', shortcut: 'Alt+R'},
  {id: 'rotated_rectangle', category: 'shapes', pointMode: '3'},
  {id: 'path', category: 'shapes', pointMode: 'polyline'},
  {id: 'circle', category: 'shapes', pointMode: '2'},
  {id: 'ellipse', category: 'shapes', pointMode: '2'},
  {id: 'polyline', category: 'shapes', pointMode: 'polyline'},
  {id: 'triangle', category: 'shapes', pointMode: '3'},
  {id: 'arc', category: 'shapes', pointMode: '3'},
  {id: 'curve', category: 'shapes', pointMode: '3'},
  {id: 'double_curve', category: 'shapes', pointMode: '4'},

  // 9. Brush & Arrow Tools (7)
  {id: 'brush', category: 'brush_arrow', pointMode: 'freehand', shortcut: 'Alt+B'},
  {id: 'highlighter', category: 'brush_arrow', pointMode: 'freehand'},
  {id: 'arrow', category: 'brush_arrow', pointMode: '2'},
  {id: 'arrow_marker', category: 'brush_arrow', pointMode: '2'},
  {id: 'arrow_up', category: 'brush_arrow', pointMode: '1'},
  {id: 'arrow_down', category: 'brush_arrow', pointMode: '1'},
  {id: 'callout_arrow', category: 'brush_arrow', pointMode: '2'},

  // 10. Text & Annotations (13)
  {id: 'text', category: 'annotation', pointMode: '1', shortcut: 'Alt+X'},
  {id: 'callout', category: 'annotation', pointMode: '2'},
  {id: 'price_note', category: 'annotation', pointMode: '2'},
  {id: 'note', category: 'annotation', pointMode: '1'},
  {id: 'price_label', category: 'annotation', pointMode: '1'},
  {id: 'pin', category: 'annotation', pointMode: '1'},
  {id: 'table', category: 'annotation', pointMode: '1'},
  {id: 'comment', category: 'annotation', pointMode: '1'},
  {id: 'marker', category: 'annotation', pointMode: '1'},
  {id: 'signpost', category: 'annotation', pointMode: '1'},
  {id: 'flag', category: 'annotation', pointMode: '1'},
  {id: 'image', category: 'annotation', pointMode: '2'},
  {id: 'idea', category: 'annotation', pointMode: '1'},

  // 11. Elliott Wave (4)
  {id: 'elliott_impulse', category: 'elliott', pointMode: '6'},
  {id: 'elliott_corrective', category: 'elliott', pointMode: '4'},
  {id: 'elliott_abc', category: 'elliott', pointMode: '4'},
  {id: 'elliott_triangle', category: 'elliott', pointMode: '6'},
];

export function getToolsForCategory(cat: DrawingCategoryId): DrawingToolMeta[] {
  const base = DRAWING_TOOLS.filter((t) => t.category === cat);
  if (cat === 'pitchfork') {
    const schiff = DRAWING_TOOLS.find((t) => t.id === 'schiff_pitchfork');
    if (schiff) {
      return [base[0], schiff, ...base.slice(1)];
    }
  }
  return base;
}

export function getToolMeta(tool: DrawingToolType): DrawingToolMeta {
  return DRAWING_TOOLS.find((t) => t.id === tool) ?? DRAWING_TOOLS[0];
}

export function isCursorModeTool(tool: DrawingToolType): boolean {
  return tool === 'cursor' || tool === 'cursor_dot' || tool === 'cursor_arrow';
}

export function isFibonacciTool(type: string): boolean {
  return type.startsWith('fib_') || type === 'pitchfan';
}

export function isGannTool(type: string): boolean {
  return type.startsWith('gann_');
}

export function isVectorDrawing(d: ChartDrawing): d is import('../../types/market').VectorDrawing {
  return 'points' in d;
}

export function isVectorDrawingType(tool: DrawingToolType): tool is VectorDrawingType {
  return (
    tool !== 'cursor' &&
    tool !== 'cursor_dot' &&
    tool !== 'cursor_arrow' &&
    tool !== 'eraser' &&
    tool !== 'hline' &&
    tool !== 'trendline' &&
    tool !== 'buy_analysis' &&
    tool !== 'sell_analysis'
  );
}

export function getDrawingLabel(
  drawing: ChartDrawing,
  t: TranslationDictionary,
  decimals = 2
): string {
  if (drawing.type === 'hline') {
    return `${t.drawingStudio.tools.hline} @ ${drawing.price.toFixed(decimals)}`;
  }
  if (drawing.type === 'trendline') {
    return t.drawingStudio.tools.trendline;
  }
  if (!isVectorDrawing(drawing)) {
    const sideLabel = drawing.direction === 'BUY' ? t.drawingStudio.tools.buy_analysis : t.drawingStudio.tools.sell_analysis;
    return `${sideLabel} (1:${drawing.riskReward.toFixed(2)})`;
  }
  const toolName = t.drawingStudio.tools[drawing.type] ?? drawing.type;
  if (drawing.text) {
    return `${toolName}: ${drawing.text}`;
  }
  return toolName;
}
