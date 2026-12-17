import React from 'react';
import {Plus, Search} from 'lucide-react';
import type {TranslationDictionary} from '../../i18n/en';

interface InstrumentSearchProps {
  search: string;
  onSearchChange: (val: string) => void;
  onOpenAddModal: () => void;
  t: TranslationDictionary;
}

export const InstrumentSearch: React.FC<InstrumentSearchProps> = ({
  search,
  onSearchChange,
  onOpenAddModal,
  t,
}) => {
  return (
    <div className="flex items-center gap-1.5">
      <div className="relative flex-1">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.common.searchPlaceholder}
          className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#040711] border border-[#1b294a] rounded text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d4af37]"
        />
      </div>
      <button
        onClick={onOpenAddModal}
        title={t.marketWatch.addSymbol}
        aria-label={t.marketWatch.addSymbol}
        className="w-8 h-8 flex items-center justify-center rounded bg-[#0c1428] border border-[#1b294a] text-slate-200 hover:text-[#f3c64f] hover:border-[#d4af37] transition-colors shrink-0 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
