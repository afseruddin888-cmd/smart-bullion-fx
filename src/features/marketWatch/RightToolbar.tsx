import React from 'react';
import {
  ArrowLeftRight,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Inbox,
  Layers,
  List,
  Newspaper,
  Users,
} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';
import type {RightPanelTab} from '../../types/market';

interface RightToolbarProps {
  activeTab: RightPanelTab;
  isCollapsed: boolean;
  onSelectTab: (tab: RightPanelTab) => void;
  onToggleCollapse: () => void;
  openPositionCount: number;
  activeAlertCount: number;
  unreadNotificationCount: number;
  t: TranslationDictionary;
}

export const RightToolbar: React.FC<RightToolbarProps> = ({
  activeTab,
  isCollapsed,
  onSelectTab,
  onToggleCollapse,
  openPositionCount,
  activeAlertCount,
  unreadNotificationCount,
  t,
}) => {
  const items: Array<{
    id: RightPanelTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {id: 'watchlist', label: t.marketWatch.tabs.watchlist, icon: <List className="w-4 h-4" />},
    {
      id: 'order',
      label: t.marketWatch.tabs.order,
      icon: <ArrowLeftRight className="w-4 h-4" />,
      badge: openPositionCount,
    },
    {
      id: 'alerts',
      label: t.marketWatch.tabs.alerts,
      icon: <Bell className="w-4 h-4" />,
      badge: activeAlertCount,
    },
    {id: 'layers', label: t.marketWatch.tabs.layers, icon: <Layers className="w-4 h-4" />},
    {id: 'news', label: t.marketWatch.tabs.news, icon: <Newspaper className="w-4 h-4" />},
    {id: 'calendar', label: t.marketWatch.tabs.calendar, icon: <Calendar className="w-4 h-4" />},
    {
      id: 'notifications',
      label: t.marketWatch.tabs.notifications,
      icon: <Inbox className="w-4 h-4" />,
      badge: unreadNotificationCount,
    },
    {id: 'community', label: t.marketWatch.tabs.community, icon: <Users className="w-4 h-4" />},
    {id: 'help', label: t.marketWatch.tabs.help, icon: <HelpCircle className="w-4 h-4" />},
  ];

  return (
    <nav
      aria-label="Right Workspace Tools"
      className="w-11 shrink-0 bg-[#070d1c] border-l border-[#1b294a] flex flex-col items-center py-2 justify-between select-none"
    >
      <div className="flex flex-col items-center gap-1.5">
        {items.map((item) => {
          const isActive = !isCollapsed && activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={item.label}
              aria-label={item.label}
              className={`relative w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#d4af37] text-[#040711]'
                  : 'text-slate-400 hover:text-[#f3c64f] hover:bg-[#111c36]'
              }`}
            >
              {item.icon}
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#d4af37] text-[#040711] font-mono text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={onToggleCollapse}
        title={isCollapsed ? t.marketWatch.openPanel : t.marketWatch.collapsePanel}
        aria-label={t.marketWatch.collapsePanel}
        className="w-8 h-8 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-[#111c36] transition-colors cursor-pointer"
      >
        {isCollapsed ? (
          <ChevronLeft className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </button>
    </nav>
  );
};
