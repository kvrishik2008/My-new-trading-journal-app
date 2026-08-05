/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { NavigationRail } from './components/NavigationRail';
import { Dashboard } from './components/Dashboard';
import { TradingJournalForm } from './components/TradingJournalForm';
import { ActivityFeed } from './components/ActivityFeed';
import { PerformanceAnalytics } from './components/PerformanceAnalytics';
import { TrashBin } from './components/TrashBin';
import { CloudSyncModal } from './components/CloudSyncModal';
import { DriveSyncModal } from './components/DriveSyncModal';
import { TradeDetailModal } from './components/TradeDetailModal';

import { Trade, ThemeMode, ThemePalette, ViewMode, ActivityFeedItem, CurrencyCode } from './types';
import { StorageService } from './services/storageService';
import { getColors } from './theme/m3Theme';

export default function App() {
  const [mode, setMode] = useState<ThemeMode>(() => StorageService.getThemeMode());
  const [palette, setPalette] = useState<ThemePalette>(() => StorageService.getThemePalette());
  const [currency, setCurrency] = useState<CurrencyCode>(() => StorageService.getCurrency());
  const [activeView, setActiveView] = useState<ViewMode>('dashboard');

  const [trades, setTrades] = useState<Trade[]>(() => StorageService.getTrades());
  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>(() => StorageService.getActivityFeed());

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [tradeToEdit, setTradeToEdit] = useState<Trade | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(true);

  // Apply M3 CSS Variables to document root whenever theme or mode changes
  useEffect(() => {
    const colors = getColors(palette, mode);
    const root = document.documentElement;

    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-on-primary', colors.onPrimary);
    root.style.setProperty('--color-primary-container', colors.primaryContainer);
    root.style.setProperty('--color-on-primary-container', colors.onPrimaryContainer);
    root.style.setProperty('--color-secondary', colors.secondary);
    root.style.setProperty('--color-secondary-container', colors.secondaryContainer);
    root.style.setProperty('--color-on-secondary-container', colors.onSecondaryContainer);
    root.style.setProperty('--color-surface', colors.surface);
    root.style.setProperty('--color-surface-container', colors.surfaceContainer);
    root.style.setProperty('--color-surface-container-high', colors.surfaceContainerHigh);
    root.style.setProperty('--color-on-surface', colors.onSurface);
    root.style.setProperty('--color-on-surface-variant', colors.onSurfaceVariant);
    root.style.setProperty('--color-outline', colors.outline);
    root.style.setProperty('--color-outline-variant', colors.outlineVariant);

    StorageService.setThemeMode(mode);
    StorageService.setThemePalette(palette);
  }, [mode, palette]);

  const handleToggleMode = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSelectPalette = (p: ThemePalette) => {
    setPalette(p);
  };

  const handleSelectCurrency = (c: CurrencyCode) => {
    setCurrency(c);
    StorageService.setCurrency(c);
  };

  const refreshData = () => {
    setTrades(StorageService.getTrades());
    setActivityFeed(StorageService.getActivityFeed());
  };

  const handleSaveTrade = (trade: Trade) => {
    if (tradeToEdit) {
      const updated = StorageService.updateTrade(trade);
      setTrades(updated);
    } else {
      const updated = StorageService.addTrade(trade);
      setTrades(updated);
    }
    setActivityFeed(StorageService.getActivityFeed());
    setTradeToEdit(null);
    setActiveView('dashboard');
  };

  const handleSoftDeleteTrade = (tradeId: string) => {
    const updated = StorageService.softDeleteTrade(tradeId);
    setTrades(updated);
    setActivityFeed(StorageService.getActivityFeed());
  };

  const handleRestoreTrade = (tradeId: string) => {
    const updated = StorageService.restoreTrade(tradeId);
    setTrades(updated);
    setActivityFeed(StorageService.getActivityFeed());
  };

  const handlePermanentlyDeleteTrade = (tradeId: string) => {
    const updated = StorageService.permanentlyDeleteTrade(tradeId);
    setTrades(updated);
    setActivityFeed(StorageService.getActivityFeed());
  };

  const handleEmptyTrashBin = () => {
    const updated = StorageService.emptyTrashBin();
    setTrades(updated);
    setActivityFeed(StorageService.getActivityFeed());
  };

  const handleSelectTradeById = (tradeId: string) => {
    const target = trades.find((t) => t.id === tradeId);
    if (target) {
      setSelectedTrade(target);
    }
  };

  const binCount = trades.filter((t) => !!t.deletedAt).length;

  return (
    <div className="min-h-screen font-sans antialiased transition-colors duration-200 bg-[var(--color-surface)] text-[var(--color-on-surface)] flex flex-col">
      
      {/* Top Bar Header */}
      <Header
        mode={mode}
        palette={palette}
        onToggleMode={handleToggleMode}
        onSelectPalette={handleSelectPalette}
        currency={currency}
        onSelectCurrency={handleSelectCurrency}
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'cloud_settings') {
            setIsSyncModalOpen(true);
          } else {
            setActiveView(view);
          }
        }}
        binCount={binCount}
        cloudSynced={cloudSynced}
        onOpenSync={() => setIsSyncModalOpen(true)}
      />

      {/* Main Body Layout with Navigation Rail */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Sidebar / Navigation Rail */}
        <NavigationRail
          activeView={activeView}
          onNavigate={(view) => {
            if (view === 'cloud_settings') {
              setIsSyncModalOpen(true);
            } else {
              setActiveView(view);
            }
          }}
          binCount={binCount}
        />

        {/* Content Area */}
        <main className="flex-1 md:pl-8 pb-20 md:pb-6 overflow-x-hidden">
          {activeView === 'dashboard' && (
            <Dashboard
              trades={trades}
              activityFeed={activityFeed}
              currency={currency}
              onNavigate={setActiveView}
              onSelectTrade={setSelectedTrade}
              onSoftDeleteTrade={handleSoftDeleteTrade}
            />
          )}

          {activeView === 'journal_form' && (
            <TradingJournalForm
              initialTrade={tradeToEdit}
              currency={currency}
              onSave={handleSaveTrade}
              onCancel={() => {
                setTradeToEdit(null);
                setActiveView('dashboard');
              }}
            />
          )}

          {activeView === 'activity_feed' && (
            <ActivityFeed
              activityFeed={activityFeed}
              trades={trades}
              onSelectTradeById={handleSelectTradeById}
            />
          )}

          {activeView === 'analytics' && (
            <PerformanceAnalytics trades={trades} currency={currency} />
          )}

          {activeView === 'trash_bin' && (
            <TrashBin
              trades={trades}
              currency={currency}
              onRestoreTrade={handleRestoreTrade}
              onPermanentlyDeleteTrade={handlePermanentlyDeleteTrade}
              onEmptyTrashBin={handleEmptyTrashBin}
            />
          )}
        </main>

      </div>

      {/* Modals */}
      <DriveSyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        trades={trades}
        activityFeed={activityFeed}
        onRestoreData={(newTrades, newActivity) => {
          StorageService.saveTrades(newTrades);
          if (newActivity) {
            StorageService.saveActivityFeed(newActivity);
          }
          refreshData();
        }}
      />

      <TradeDetailModal
        trade={selectedTrade}
        currency={currency}
        onClose={() => setSelectedTrade(null)}
        onEdit={(trade) => {
          setTradeToEdit(trade);
          setActiveView('journal_form');
        }}
        onSoftDelete={handleSoftDeleteTrade}
      />

    </div>
  );
}
