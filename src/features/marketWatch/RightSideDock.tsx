import React, {useEffect, useState} from 'react';
import {Bell, Plus, Trash2, X} from 'lucide-react';
import type {OrderDraftPreview} from '../../chart/livePositionOverlay';
import type {SupportedLocale} from '../../i18n';
import type {TranslationDictionary} from '../../i18n/en';
import type {
  AppNotificationItem,
  ChartAlert,
  ChartDrawing,
  CustomUserIndicator,
  DataSourceType,
  EconomicEventItem,
  IndicatorSettings,
  MarketNewsItem,
  MarketQuote,
  PendingDemoOrder,
  RightPanelTab,
  UserWatchlist,
  VirtualDemoPosition,
  WatchlistViewMode,
} from '../../types/market';
import type {DemoOrderPrefill, SubmittedDemoOrder} from '../demo/DemoOrderModal';
import {SideOrderPanel, type PanelWidthPreset} from '../demo/SideOrderPanel';
import {AssetDetailsPanel} from './AssetDetailsPanel';
import {AssetNewsPanel} from './AssetNewsPanel';
import {RightToolbar} from './RightToolbar';
import {WatchlistPanel} from './WatchlistPanel';
import {getDrawingLabel} from '../../chart/drawings/toolRegistry';

interface RightSideDockProps {
  activeTab: RightPanelTab;
  onSelectTab: (tab: RightPanelTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
  isPanelExpanded: boolean;
  onToggleExpandPanel: () => void;
  // Watchlist props
  watchlists: UserWatchlist[];
  activeWatchlistId: string;
  onSelectWatchlist: (id: string) => void;
  onCreateWatchlist: (name: string) => void;
  onRenameWatchlist: (id: string, name: string) => void;
  onDeleteWatchlist: (id: string) => void;
  onRemoveSymbolFromList: (watchlistId: string, symbol: string) => void;
  onReorderSymbolInList: (watchlistId: string, symbol: string, dir: 'up' | 'down') => void;
  viewMode: WatchlistViewMode;
  onChangeViewMode: (mode: WatchlistViewMode) => void;
  // Quotes & Active Symbol
  quotes: MarketQuote[];
  activeSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onOpenAddSymbolModal: () => void;
  // News & Calendar
  newsItems: MarketNewsItem[];
  calendarEvents: EconomicEventItem[];
  locale: SupportedLocale;
  // Alerts
  alerts: ChartAlert[];
  onOpenAlertsModal: () => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  // Object Tree / Layers
  indicators: IndicatorSettings;
  onToggleIndicator: (key: keyof IndicatorSettings) => void;
  customIndicators: CustomUserIndicator[];
  onToggleCustomIndicator: (id: string) => void;
  drawings: ChartDrawing[];
  onDeleteDrawing: (id: string) => void;
  // Notifications
  notifications: AppNotificationItem[];
  onMarkAllNotificationsRead: () => void;
  // Side Order Panel & Live Demo Trading
  dataSource: DataSourceType;
  demoBalance: number;
  demoFreeMargin: number;
  orderInitialDirection: 'BUY' | 'SELL';
  orderPrefill?: DemoOrderPrefill | null;
  openPositions: VirtualDemoPosition[];
  pendingOrders: PendingDemoOrder[];
  selectedPositionId: string | null;
  onConfirmOrder: (order: SubmittedDemoOrder) => void;
  onModifySlTp: (id: string, stopLoss: number, takeProfit: number) => void;
  onModifyLotSize: (id: string, lotSize: number) => void;
  onClosePosition: (id: string, exitPrice: number) => void;
  onCancelPendingOrder: (id: string) => void;
  onSelectPosition: (id: string | null) => void;
  onDraftOrderChange: (draft: OrderDraftPreview | null) => void;
  t: TranslationDictionary;
}

const WIDTH_STORAGE_KEY = 'sbfx_right_panel_width';

export const RightSideDock: React.FC<RightSideDockProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  isMobileDrawerOpen,
  onCloseMobileDrawer,
  isPanelExpanded,
  onToggleExpandPanel,
  watchlists,
  activeWatchlistId,
  onSelectWatchlist,
  onCreateWatchlist,
  onRenameWatchlist,
  onDeleteWatchlist,
  onRemoveSymbolFromList,
  onReorderSymbolInList,
  viewMode,
  onChangeViewMode,
  quotes,
  activeSymbol,
  onSelectSymbol,
  onOpenAddSymbolModal,
  newsItems,
  calendarEvents,
  locale,
  alerts,
  onOpenAlertsModal,
  onToggleAlert,
  onDeleteAlert,
  indicators,
  onToggleIndicator,
  customIndicators,
  onToggleCustomIndicator,
  drawings,
  onDeleteDrawing,
  notifications,
  onMarkAllNotificationsRead,
  dataSource,
  demoBalance,
  demoFreeMargin,
  orderInitialDirection,
  orderPrefill,
  openPositions,
  pendingOrders,
  selectedPositionId,
  onConfirmOrder,
  onModifySlTp,
  onModifyLotSize,
  onClosePosition,
  onCancelPendingOrder,
  onSelectPosition,
  onDraftOrderChange,
  t,
}) => {
  const [panelWidth, setPanelWidth] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(WIDTH_STORAGE_KEY);
      const parsed = raw ? Number(raw) : 310;
      return Number.isFinite(parsed) ? Math.min(540, Math.max(240, parsed)) : 310;
    } catch {
      return 310;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WIDTH_STORAGE_KEY, String(panelWidth));
    } catch {
      // ignore
    }
  }, [panelWidth]);

  const handleSetWidthPreset = (preset: PanelWidthPreset) => {
    if (preset === 'compact') setPanelWidth(260);
    else if (preset === 'wide') setPanelWidth(420);
    else setPanelWidth(315);
  };

  const handleStartWidthResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = panelWidth;

    const onMove = (ev: PointerEvent) => {
      const next = Math.min(540, Math.max(240, startWidth + (startX - ev.clientX)));
      setPanelWidth(Math.round(next));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const activeQuote = quotes.find((q) => q.symbol === activeSymbol);
  const symbolAlerts = alerts.filter((a) => a.symbol === activeSymbol);
  const activeAlertCount = symbolAlerts.filter((a) => a.active && !a.triggered).length;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const openPositionCount = openPositions.filter((p) => p.status === 'open').length;
  const symbolDrawings = drawings.filter((d) => d.symbol === activeSymbol);

  const indicatorLabels: Array<[keyof IndicatorSettings, string]> = [
    ['ema20', t.chart.ema20],
    ['ema50', t.chart.ema50],
    ['sma200', t.chart.sma200],
    ['bollinger', t.chart.bollinger],
    ['rsi14', t.chart.rsi14],
    ['volume', t.chart.volume],
    ['sessions', t.chart.sessions],
    ['killzones', t.chart.killzones],
    ['midnightOpen', t.chart.midnightOpen],
    ['smcStructure', t.chart.smcStructure],
    ['smcFvg', t.chart.smcFvg],
    ['smcOrderBlocks', t.chart.smcOrderBlocks],
    ['smcLiquidity', t.chart.smcLiquidity],
  ];

  const activeIndicatorEntries = indicatorLabels.filter(([k]) => indicators[k]);

  const panelContent = (
    <div className="flex-1 min-h-0 flex flex-col bg-[#070d1c] overflow-y-auto min-w-0">
      {activeTab === 'watchlist' && (
        <>
          <WatchlistPanel
            watchlists={watchlists}
            activeWatchlistId={activeWatchlistId}
            onSelectWatchlist={onSelectWatchlist}
            onCreateWatchlist={onCreateWatchlist}
            onRenameWatchlist={onRenameWatchlist}
            onDeleteWatchlist={onDeleteWatchlist}
            onRemoveSymbolFromList={onRemoveSymbolFromList}
            onReorderSymbolInList={onReorderSymbolInList}
            quotes={quotes}
            activeSymbol={activeSymbol}
            onSelectSymbol={onSelectSymbol}
            onOpenAddSymbolModal={onOpenAddSymbolModal}
            viewMode={viewMode}
            onChangeViewMode={onChangeViewMode}
            isPanelExpanded={isPanelExpanded}
            onToggleExpandPanel={onToggleExpandPanel}
            t={t}
          />
          <AssetDetailsPanel quote={activeQuote} t={t} />
          <AssetNewsPanel
            items={newsItems}
            activeSymbol={activeSymbol}
            locale={locale}
            compact
            t={t}
          />
        </>
      )}

      {activeTab === 'order' && (
        <SideOrderPanel
          symbol={activeSymbol}
          bid={activeQuote?.bid ?? activeQuote?.price ?? 0}
          ask={activeQuote?.ask ?? activeQuote?.price ?? 0}
          decimals={activeQuote?.decimals ?? 2}
          dataSource={dataSource}
          balance={demoBalance}
          freeMargin={demoFreeMargin}
          initialDirection={orderInitialDirection}
          prefill={orderPrefill}
          openPositions={openPositions}
          pendingOrders={pendingOrders}
          selectedPositionId={selectedPositionId}
          panelWidth={isPanelExpanded ? 440 : panelWidth}
          onSetPanelWidthPreset={handleSetWidthPreset}
          onConfirmOrder={onConfirmOrder}
          onModifySlTp={onModifySlTp}
          onModifyLotSize={onModifyLotSize}
          onClosePosition={onClosePosition}
          onCancelPendingOrder={onCancelPendingOrder}
          onSelectPosition={onSelectPosition}
          onDraftChange={onDraftOrderChange}
          t={t}
        />
      )}

      {activeTab === 'alerts' && (
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#1b294a] pb-2.5">
            <h3 className="font-display text-xs font-bold text-slate-100">
              {t.marketWatch.tabs.alerts} · {activeSymbol}
            </h3>
            <button
              onClick={onOpenAlertsModal}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-[#d4af37] text-[#040711] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{t.common.add}</span>
            </button>
          </div>

          {symbolAlerts.length === 0 ? (
            <p className="text-xs text-slate-400">{t.alertModal.noAlerts}</p>
          ) : (
            <div className="divide-y divide-[#1b294a]/60 border border-[#1b294a] rounded-md overflow-hidden">
              {symbolAlerts.map((a) => (
                <div
                  key={a.id}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs bg-[#040711]"
                >
                  <div className="min-w-0">
                    <div className="text-slate-100 truncate flex items-center gap-1.5">
                      <Bell className="w-3 h-3 text-[#f3c64f] shrink-0" />
                      <span>{a.condition}</span>
                    </div>
                    {a.targetPrice !== undefined && (
                      <div className="font-mono text-[11px] text-slate-400">
                        {a.targetPrice}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onToggleAlert(a.id)}
                      className={`px-2 py-0.5 text-[10px] rounded cursor-pointer ${
                        a.triggered
                          ? 'bg-[#d4af37]/20 text-[#f3c64f]'
                          : a.active
                          ? 'bg-[#16a34a]/20 text-[#4ade80]'
                          : 'bg-[#111c36] text-slate-400'
                      }`}
                    >
                      {a.triggered ? 'Triggered' : a.active ? t.common.active : 'Paused'}
                    </button>
                    <button
                      onClick={() => onDeleteAlert(a.id)}
                      className="p-1 text-slate-400 hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'layers' && (
        <div className="p-3.5 space-y-4">
          <h3 className="font-display text-xs font-bold text-slate-100 border-b border-[#1b294a] pb-2.5">
            {t.marketWatch.tabs.layers} · {activeSymbol}
          </h3>

          {activeIndicatorEntries.length === 0 &&
          customIndicators.filter((c) => c.enabled).length === 0 &&
          symbolDrawings.length === 0 ? (
            <p className="text-xs text-slate-400">{t.marketWatch.layersEmpty}</p>
          ) : (
            <div className="space-y-3 text-xs">
              {activeIndicatorEntries.map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center justify-between px-2.5 py-2 bg-[#040711] border border-[#1b294a] rounded"
                >
                  <span className="text-slate-200 truncate">{label}</span>
                  <button
                    onClick={() => onToggleIndicator(key)}
                    className="text-[11px] text-[#f87171] hover:underline shrink-0 cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
              ))}

              {customIndicators
                .filter((c) => c.enabled)
                .map((ci) => (
                  <div
                    key={ci.id}
                    className="flex items-center justify-between px-2.5 py-2 bg-[#040711] border border-[#1b294a] rounded"
                  >
                    <span className="text-slate-200 truncate">{ci.name}</span>
                    <button
                      onClick={() => onToggleCustomIndicator(ci.id)}
                      className="text-[11px] text-[#f87171] hover:underline shrink-0 cursor-pointer"
                    >
                      Hide
                    </button>
                  </div>
                ))}

              {symbolDrawings.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between px-2.5 py-2 bg-[#040711] border border-[#1b294a] rounded"
                >
                  <span className="text-slate-200 font-mono truncate">
                    {getDrawingLabel(d, t, activeQuote?.decimals ?? 2)}
                  </span>
                  <button
                    onClick={() => onDeleteDrawing(d.id)}
                    aria-label={t.common.delete}
                    className="p-1 text-slate-400 hover:text-[#f87171] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'news' && (
        <AssetNewsPanel
          items={newsItems}
          activeSymbol={activeSymbol}
          locale={locale}
          compact={false}
          t={t}
        />
      )}

      {activeTab === 'calendar' && (
        <div className="p-3.5 space-y-3">
          <h3 className="font-display text-xs font-bold text-slate-100 border-b border-[#1b294a] pb-2.5">
            {t.marketWatch.calendarTitle}
          </h3>
          <div className="divide-y divide-[#1b294a]/60">
            {calendarEvents.map((ev) => (
              <div key={ev.id} className="py-2.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#f3c64f]">{ev.currency}</span>
                  <span
                    className={
                      ev.impact === 'high' ? 'text-[#f87171]' : 'text-slate-400'
                    }
                  >
                    {ev.impact.toUpperCase()}
                  </span>
                </div>
                <div className="font-medium text-slate-100">{ev.title}</div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                  <span>{new Date(ev.scheduledTime).toLocaleDateString()}</span>
                  <span>
                    F: {ev.forecast} · P: {ev.previous}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#1b294a] pb-2.5">
            <h3 className="font-display text-xs font-bold text-slate-100">
              {t.marketWatch.notificationsTitle}
            </h3>
            {notifications.length > 0 && (
              <button
                onClick={onMarkAllNotificationsRead}
                className="text-[11px] text-[#f3c64f] hover:underline cursor-pointer"
              >
                {t.marketWatch.markAllRead}
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-400">{t.marketWatch.noNotifications}</p>
          ) : (
            <div className="divide-y divide-[#1b294a]/60">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`py-2.5 text-xs space-y-0.5 ${
                    n.read ? 'opacity-65' : ''
                  }`}
                >
                  <div className="font-semibold text-slate-100">{n.title}</div>
                  <div className="text-slate-300">{n.message}</div>
                  <div className="text-[10px] font-mono text-slate-500">
                    {new Date(n.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'community' && (
        <div className="p-4 space-y-3">
          <h3 className="font-display text-xs font-bold text-slate-100 border-b border-[#1b294a] pb-2.5">
            {t.marketWatch.communityTitle}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {t.marketWatch.communityDesc}
          </p>
        </div>
      )}

      {activeTab === 'help' && (
        <div className="p-4 space-y-3 text-xs text-slate-300 leading-relaxed">
          <h3 className="font-display font-bold text-slate-100 border-b border-[#1b294a] pb-2.5">
            {t.marketWatch.helpTitle}
          </h3>
          <p>{t.marketWatch.helpShortcuts}</p>
          <p className="pt-2 border-t border-[#1b294a]/70 text-slate-400">
            {t.marketWatch.helpDataPolicy}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Docked Right-Side Panel + Far-Right Vertical Icon Toolbar */}
      <div className="hidden lg:flex shrink-0 h-full min-h-0 border border-[#1b294a] rounded-lg overflow-hidden bg-[#070d1c] relative">
        {!isCollapsed && (
          <>
            <div
              onPointerDown={handleStartWidthResize}
              title="Drag to resize side panel"
              className="w-1.5 shrink-0 h-full cursor-col-resize bg-[#070d1c] hover:bg-[#d4af37]/70 active:bg-[#d4af37] border-r border-[#1b294a]/70 transition-colors"
            />
            <div
              style={{width: `${isPanelExpanded ? 440 : panelWidth}px`}}
              className="flex flex-col h-full min-h-0 transition-[width] duration-75"
            >
              {panelContent}
            </div>
          </>
        )}

        <RightToolbar
          activeTab={activeTab}
          isCollapsed={isCollapsed}
          onSelectTab={(tab) => {
            if (!isCollapsed && activeTab === tab) {
              onToggleCollapse();
            } else {
              onSelectTab(tab);
              if (isCollapsed) onToggleCollapse();
            }
          }}
          onToggleCollapse={onToggleCollapse}
          openPositionCount={openPositionCount}
          activeAlertCount={activeAlertCount}
          unreadNotificationCount={unreadCount}
          t={t}
        />
      </div>

      {/* Mobile Slide-In Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/70">
          <div className="w-[90vw] max-w-sm h-full bg-[#070d1c] border-l border-[#1b294a] flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-[#1b294a] flex items-center justify-between">
              <span className="font-display text-xs font-bold text-[#f3c64f]">
                {t.marketWatch.openPanel}
              </span>
              <button
                onClick={onCloseMobileDrawer}
                aria-label={t.common.close}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-1 min-h-0 overflow-hidden">
              {panelContent}
              <RightToolbar
                activeTab={activeTab}
                isCollapsed={false}
                onSelectTab={(tab) => onSelectTab(tab)}
                onToggleCollapse={onCloseMobileDrawer}
                openPositionCount={openPositionCount}
                activeAlertCount={activeAlertCount}
                unreadNotificationCount={unreadCount}
                t={t}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
