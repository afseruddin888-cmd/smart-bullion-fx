import React, {useEffect, useRef, useState} from 'react';
import {ChevronDown, Globe, ShieldCheck} from 'lucide-react';
import {LOCALE_REGISTRY, type SupportedLocale} from '../i18n';
import type {TranslationDictionary} from '../i18n/en';

export type ActiveTab = 'charts' | 'dashboard' | 'demo' | 'news';

interface TopBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  locale: SupportedLocale;
  onLocaleChange: (locale: SupportedLocale) => void;
  activeProfileName?: string;
  t: TranslationDictionary;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onTabChange,
  locale,
  onLocaleChange,
  activeProfileName,
  t,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onWinClick = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onWinClick);
    return () => window.removeEventListener('mousedown', onWinClick);
  }, [langMenuOpen]);

  const navItems: Array<{id: ActiveTab; label: string}> = [
    {id: 'charts', label: t.nav.charts},
    {id: 'dashboard', label: t.nav.dashboard},
    {id: 'demo', label: t.nav.demoBook},
    {id: 'news', label: t.nav.news},
  ];

  const activeLocale =
    LOCALE_REGISTRY.find((l) => l.code === locale) ?? LOCALE_REGISTRY[0];

  return (
    <header className="h-12 px-3 lg:px-5 bg-[#070d1c] border-b border-[#1b294a] flex items-center justify-between gap-4 shrink-0 relative z-40">
      {/* Zone 1: Brand Wordmark + Clear DEMO ACCOUNT Badge */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={() => onTabChange('charts')}
          className="font-display text-sm sm:text-base font-bold tracking-tight text-[#f3c64f] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.brandName}
        </button>

        <button
          onClick={() => onTabChange('demo')}
          title={t.demo.disclaimer}
          className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16a34a]/15 border border-[#16a34a]/45 text-[10px] font-bold tracking-wide text-[#4ade80] whitespace-nowrap cursor-pointer hover:bg-[#16a34a]/25"
        >
          <ShieldCheck className="w-3 h-3" />
          <span>{t.demo.badge}</span>
          {activeProfileName && (
            <span className="text-slate-300 font-medium hidden md:inline">
              · {activeProfileName}
            </span>
          )}
        </button>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
                isActive
                  ? 'text-slate-50 border-[#d4af37]'
                  : 'text-slate-400 border-transparent hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 9-Language Selector Dropdown */}
      <div ref={langMenuRef} className="relative shrink-0">
        <button
          onClick={() => setLangMenuOpen((v) => !v)}
          aria-label={t.common.language}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#040711] border border-[#1b294a] hover:border-[#d4af37]/60 text-xs font-medium text-slate-100 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#f3c64f]" />
          <span className="font-mono text-[11px] text-[#f3c64f]">{activeLocale.shortLabel}</span>
          <span className="hidden md:inline text-slate-200">{activeLocale.nativeName}</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {langMenuOpen && (
          <div className="absolute right-0 mt-1.5 w-48 bg-[#070d1c] border border-[#1b294a] rounded-lg shadow-2xl p-1 z-50">
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 border-b border-[#1b294a] mb-1">
              {t.common.language} (9)
            </div>
            {LOCALE_REGISTRY.map((item) => {
              const isSelected = item.code === locale;
              return (
                <button
                  key={item.code}
                  onClick={() => {
                    onLocaleChange(item.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#d4af37] text-[#040711] font-semibold'
                      : 'text-slate-200 hover:bg-[#111c36]'
                  }`}
                >
                  <span>{item.nativeName}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? 'text-[#040711]/80' : 'text-slate-400'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
