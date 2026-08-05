import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Cloud,
  CloudCheck,
  Palette,
  Trash2,
  PlusCircle,
  TrendingUp,
  RotateCw,
  Sparkles,
  Coins
} from 'lucide-react';
import { ThemeMode, ThemePalette, ViewMode, CurrencyCode } from '../types';
import { PALETTES } from '../theme/m3Theme';
import { CURRENCIES } from '../utils/tradeUtils';

interface HeaderProps {
  mode: ThemeMode;
  palette: ThemePalette;
  onToggleMode: () => void;
  onSelectPalette: (palette: ThemePalette) => void;
  currency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  binCount: number;
  cloudSynced: boolean;
  onOpenSync: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  palette,
  onToggleMode,
  onSelectPalette,
  currency,
  onSelectCurrency,
  activeView,
  onNavigate,
  binCount,
  cloudSynced,
  onOpenSync,
}) => {
  const [showPaletteMenu, setShowPaletteMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  const viewTitles: Record<ViewMode, string> = {
    dashboard: 'Trading Dashboard',
    journal_form: 'New Journal Entry',
    activity_feed: 'Activity Feed',
    analytics: 'Performance Analytics',
    trash_bin: 'Trash Bin (15-Day Storage)',
    cloud_settings: 'Cloud Sync & Backups',
    drive_sync: 'Google Drive Sync',
  };

  const currentCurrency = CURRENCIES[currency] || CURRENCIES.USD;

  return (
    <header className="sticky top-0 z-30 shadow-xs border-b backdrop-blur-md transition-colors duration-200 bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand Logo & Current View */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center space-x-2.5 focus:outline-hidden group"
          >
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold shadow-xs transition-transform group-hover:scale-105 bg-[var(--color-primary)] text-[var(--color-on-primary)]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-left hidden sm:block">
              <span className="text-lg font-serif font-bold tracking-tight block leading-tight text-[var(--color-on-surface)]">
                TRADING JOURNAL
              </span>
              <span className="text-xs font-mono text-[var(--color-on-surface-variant)] opacity-80">
                Material UI 3 • {viewTitles[activeView]}
              </span>
            </div>
          </button>
        </div>

        {/* Right: Actions (Currency Selector, Palette Selector, Theme Toggle, Cloud Sync, Bin, Add Entry) */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Cloud Sync Status Button */}
          <button
            onClick={onOpenSync}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]"
            title="Cloud Storage Sync Status"
          >
            {cloudSynced ? (
              <>
                <CloudCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden md:inline">Cloud Synced</span>
              </>
            ) : (
              <>
                <Cloud className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="hidden md:inline">Sync Pending</span>
              </>
            )}
          </button>

          {/* Currency Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowCurrencyMenu(!showCurrencyMenu);
                setShowPaletteMenu(false);
              }}
              className="px-2.5 py-1.5 rounded-full border text-xs font-mono font-bold flex items-center space-x-1 transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]"
              title="Select Base Display Currency"
            >
              <Coins className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>{currentCurrency.symbol} {currentCurrency.code}</span>
            </button>

            {showCurrencyMenu && (
              <div
                className="absolute right-0 mt-2 w-52 rounded-2xl shadow-xl p-2 border z-50 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]"
                onClick={() => setShowCurrencyMenu(false)}
              >
                <div className="px-3 py-1.5 text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-wider">
                  Select Currency Option
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const curr = CURRENCIES[code];
                    const isSelected = currency === code;
                    return (
                      <button
                        key={code}
                        onClick={() => onSelectCurrency(code)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] font-bold'
                            : 'hover:bg-[var(--color-surface-container-high)]'
                        }`}
                      >
                        <span>{curr.name}</span>
                        <span className="font-mono font-bold">{curr.symbol}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Palette Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowPaletteMenu(!showPaletteMenu);
                setShowCurrencyMenu(false);
              }}
              className="p-2 rounded-full border transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]"
              title="Color Palettes"
            >
              <Palette className="w-4 h-4" />
            </button>

            {showPaletteMenu && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-2xl shadow-xl p-2 border z-50 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]"
                onClick={() => setShowPaletteMenu(false)}
              >
                <div className="px-3 py-1.5 text-xs font-bold text-[var(--color-on-surface-variant)] uppercase tracking-wider">
                  Color Palettes
                </div>
                <div className="space-y-1">
                  {(Object.keys(PALETTES) as ThemePalette[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => onSelectPalette(key)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                        palette === key
                          ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] font-bold'
                          : 'hover:bg-[var(--color-surface-container-high)]'
                      }`}
                    >
                      <span>{PALETTES[key].name}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/20"
                        style={{ backgroundColor: PALETTES[key][mode].primary }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={onToggleMode}
            className="p-2 rounded-full border transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]"
            title={mode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {mode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
          </button>

          {/* Trash Bin Quick Link */}
          <button
            onClick={() => onNavigate('trash_bin')}
            className={`relative p-2 rounded-full border transition-colors ${
              activeView === 'trash_bin'
                ? 'bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-primary)]'
                : 'bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]'
            }`}
            title="15-Day Trash Bin"
          >
            <Trash2 className="w-4 h-4" />
            {binCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center bg-rose-600 text-white shadow-xs">
                {binCount}
              </span>
            )}
          </button>

          {/* Log Trade Primary FAB */}
          <button
            onClick={() => onNavigate('journal_form')}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold shadow-sm transition-transform active:scale-95 bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-90"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Log Trade</span>
          </button>

        </div>
      </div>
    </header>
  );
};
