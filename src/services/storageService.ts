import { Trade, ActivityFeedItem, ThemeMode, ThemePalette, CurrencyCode } from '../types';
import { getSampleSeedTrades, isExpiredFromBin, TRASH_RETENTION_MS } from '../utils/tradeUtils';

const STORAGE_KEYS = {
  TRADES: 'm3_journal_trades_v1',
  ACTIVITY: 'm3_journal_activity_v1',
  THEME_MODE: 'm3_journal_theme_mode_v1',
  THEME_PALETTE: 'm3_journal_theme_palette_v1',
  CURRENCY: 'm3_journal_currency_v1',
  CLOUD_SYNC_STATUS: 'm3_journal_cloud_sync_status_v1',
};

export class StorageService {
  // Load all trades (active + bin) and purge expired items (> 15 days)
  static getTrades(): Trade[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRADES);
      if (!raw) {
        const seed = getSampleSeedTrades();
        this.saveTrades(seed);
        return seed;
      }
      const trades: Trade[] = JSON.parse(raw);
      
      // Perform 15-day bin auto-purge
      const now = Date.now();
      const validTrades = trades.filter((t) => {
        if (!t.deletedAt) return true;
        // Check if older than 15 days (15 * 24 * 60 * 60 * 1000)
        return now - t.deletedAt < TRASH_RETENTION_MS;
      });

      if (validTrades.length !== trades.length) {
        this.saveTrades(validTrades);
        this.logActivity({
          id: 'act-' + now,
          type: 'trade_deleted',
          title: 'Trash Bin Purged',
          description: `Automatically permanently removed trades stored in bin for over 15 days.`,
          timestamp: now
        });
      }

      return validTrades;
    } catch (e) {
      console.error('Error loading trades from storage:', e);
      return getSampleSeedTrades();
    }
  }

  static saveTrades(trades: Trade[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TRADES, JSON.stringify(trades));
    } catch (e) {
      console.error('Error saving trades to storage:', e);
    }
  }

  static addTrade(trade: Trade): Trade[] {
    const trades = this.getTrades();
    const updated = [trade, ...trades];
    this.saveTrades(updated);

    this.logActivity({
      id: 'act-' + Date.now(),
      type: 'trade_created',
      title: `Trade Logged: ${trade.symbol}`,
      description: `${trade.direction} setup on ${trade.timeframe} (${trade.marketSession} Session). Result: ${trade.result}`,
      timestamp: Date.now(),
      tradeId: trade.id,
      symbol: trade.symbol,
      result: trade.result,
      pnlAmount: typeof trade.pnlAmount === 'number' ? trade.pnlAmount : 0
    });

    return updated;
  }

  static updateTrade(trade: Trade): Trade[] {
    const trades = this.getTrades();
    const index = trades.findIndex((t) => t.id === trade.id);
    if (index === -1) return trades;

    trades[index] = { ...trade, updatedAt: Date.now() };
    this.saveTrades(trades);

    this.logActivity({
      id: 'act-' + Date.now(),
      type: 'trade_updated',
      title: `Trade Updated: ${trade.symbol}`,
      description: `Updated entry specifications and notes. Result: ${trade.result}`,
      timestamp: Date.now(),
      tradeId: trade.id,
      symbol: trade.symbol,
      result: trade.result,
      pnlAmount: typeof trade.pnlAmount === 'number' ? trade.pnlAmount : 0
    });

    return trades;
  }

  static softDeleteTrade(tradeId: string): Trade[] {
    const trades = this.getTrades();
    const target = trades.find((t) => t.id === tradeId);
    if (!target) return trades;

    target.deletedAt = Date.now();
    this.saveTrades(trades);

    this.logActivity({
      id: 'act-' + Date.now(),
      type: 'trade_deleted',
      title: `Moved to Bin: ${target.symbol}`,
      description: `Trade placed in Trash Bin. Will be stored for 15 days before permanent removal.`,
      timestamp: Date.now(),
      tradeId: target.id,
      symbol: target.symbol
    });

    return trades;
  }

  static restoreTrade(tradeId: string): Trade[] {
    const trades = this.getTrades();
    const target = trades.find((t) => t.id === tradeId);
    if (!target) return trades;

    target.deletedAt = null;
    this.saveTrades(trades);

    this.logActivity({
      id: 'act-' + Date.now(),
      type: 'trade_restored',
      title: `Restored Trade: ${target.symbol}`,
      description: `Trade restored from Trash Bin back to active journal.`,
      timestamp: Date.now(),
      tradeId: target.id,
      symbol: target.symbol
    });

    return trades;
  }

  static permanentlyDeleteTrade(tradeId: string): Trade[] {
    const trades = this.getTrades();
    const filtered = trades.filter((t) => t.id !== tradeId);
    this.saveTrades(filtered);
    return filtered;
  }

  static emptyTrashBin(): Trade[] {
    const trades = this.getTrades();
    const active = trades.filter((t) => !t.deletedAt);
    this.saveTrades(active);

    this.logActivity({
      id: 'act-' + Date.now(),
      type: 'trade_deleted',
      title: 'Emptied Trash Bin',
      description: `Permanently removed all deleted trades from storage.`,
      timestamp: Date.now()
    });

    return active;
  }

  // Activity Feed
  static getActivityFeed(): ActivityFeedItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  static saveActivityFeed(feed: ActivityFeedItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(feed));
    } catch (e) {
      console.error('Error saving activity feed:', e);
    }
  }

  static logActivity(item: ActivityFeedItem): void {
    try {
      const feed = this.getActivityFeed();
      const updated = [item, ...feed].slice(0, 100); // keep last 100 activities
      localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(updated));
    } catch (e) {
      console.error('Error logging activity:', e);
    }
  }

  // Theme settings
  static getThemeMode(): ThemeMode {
    return (localStorage.getItem(STORAGE_KEYS.THEME_MODE) as ThemeMode) || 'light';
  }

  static setThemeMode(mode: ThemeMode): void {
    localStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
  }

  static getThemePalette(): ThemePalette {
    return (localStorage.getItem(STORAGE_KEYS.THEME_PALETTE) as ThemePalette) || 'sand';
  }

  static setThemePalette(palette: ThemePalette): void {
    localStorage.setItem(STORAGE_KEYS.THEME_PALETTE, palette);
  }

  // Currency Setting
  static getCurrency(): CurrencyCode {
    return (localStorage.getItem(STORAGE_KEYS.CURRENCY) as CurrencyCode) || 'USD';
  }

  static setCurrency(currency: CurrencyCode): void {
    localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
  }

  // Cloud Sync Info
  static getCloudSyncInfo(): { lastSynced: number | null; isSyncing: boolean; cloudConnected: boolean } {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CLOUD_SYNC_STATUS);
      if (!raw) return { lastSynced: Date.now() - 3600000, isSyncing: false, cloudConnected: true };
      return JSON.parse(raw);
    } catch (e) {
      return { lastSynced: null, isSyncing: false, cloudConnected: false };
    }
  }

  static setCloudSyncInfo(info: { lastSynced: number | null; isSyncing: boolean; cloudConnected: boolean }): void {
    localStorage.setItem(STORAGE_KEYS.CLOUD_SYNC_STATUS, JSON.stringify(info));
  }

  // JSON Import & Export
  static exportDataJSON(): string {
    const trades = this.getTrades();
    const activity = this.getActivityFeed();
    return JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      trades,
      activity
    }, null, 2);
  }

  static importDataJSON(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.trades && Array.isArray(parsed.trades)) {
        this.saveTrades(parsed.trades);
        if (parsed.activity && Array.isArray(parsed.activity)) {
          localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(parsed.activity));
        }
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }
}
