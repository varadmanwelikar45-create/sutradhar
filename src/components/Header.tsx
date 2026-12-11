import React from 'react';
import { LogOut, WifiOff } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface HeaderProps {
  t: TranslationBundle;
  isSignedIn: boolean;
  onOpenOfflineHelp: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  isSignedIn,
  onOpenOfflineHelp,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0B1120] border-b border-slate-800/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          {t.brandName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          {!isSignedIn && (
            <a
              href="#cooperative"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navOverview}
            </a>
          )}
          <button
            type="button"
            onClick={onOpenOfflineHelp}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navOfflineHelp}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {!isSignedIn ? (
            <button
              type="button"
              onClick={onOpenOfflineHelp}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <WifiOff className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>{t.headerOfflineBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <LogOut className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>{t.headerSignOut}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
