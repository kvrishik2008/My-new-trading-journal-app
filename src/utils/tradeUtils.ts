import { Trade, AnalyticsSummary, ActivityFeedItem, CurrencyCode, CurrencyConfig } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar ($)' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound (£)' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen (¥)' },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹)' },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar (A$)' },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar (C$)' },
  CHF: { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc (Fr)' },
  USDT: { code: 'USDT', symbol: '₮', name: 'Tether Crypto (₮)' },
};

export function getCurrencySymbol(code: CurrencyCode = 'USD'): string {
  return CURRENCIES[code]?.symbol || '$';
}

export function formatCurrencyAmount(
  amount: number | '',
  code: CurrencyCode = 'USD',
  showSign: boolean = true
): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return `${getCurrencySymbol(code)}0`;
  }
  const symbol = getCurrencySymbol(code);
  const formattedVal = Math.abs(amount).toLocaleString();
  if (!showSign) {
    return `${symbol}${formattedVal}`;
  }
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  return `${sign}${symbol}${formattedVal}`;
}

export function calculateTradeMetrics(
  entryPrice: number | '',
  stopLoss: number | '',
  takeProfit: number | '',
  direction: 'Buy' | 'Sell',
  riskPercentage: number | '',
  accountBalance: number = 10000
): { riskAmount: number; lotSize: number; rrRatio: number } {
  let riskAmount = 0;
  let lotSize = 0;
  let rrRatio = 0;

  if (typeof riskPercentage === 'number' && riskPercentage > 0) {
    riskAmount = (accountBalance * riskPercentage) / 100;
  }

  if (
    typeof entryPrice === 'number' &&
    typeof stopLoss === 'number' &&
    typeof takeProfit === 'number' &&
    entryPrice > 0 &&
    stopLoss > 0 &&
    takeProfit > 0
  ) {
    let riskPips = 0;
    let rewardPips = 0;

    if (direction === 'Buy') {
      riskPips = Math.abs(entryPrice - stopLoss);
      rewardPips = Math.abs(takeProfit - entryPrice);
    } else {
      riskPips = Math.abs(stopLoss - entryPrice);
      rewardPips = Math.abs(entryPrice - takeProfit);
    }

    if (riskPips > 0) {
      rrRatio = Number((rewardPips / riskPips).toFixed(2));
      
      // Approximate lot size for 100k contract size forex or standard units
      if (riskAmount > 0) {
        lotSize = Number((riskAmount / (riskPips * 10)).toFixed(2));
      }
    }
  }

  return {
    riskAmount: Number(riskAmount.toFixed(2)),
    lotSize: lotSize > 0 ? lotSize : 0.1,
    rrRatio: rrRatio > 0 ? rrRatio : 0
  };
}

export function computeAnalytics(trades: Trade[]): AnalyticsSummary {
  const activeTrades = trades.filter((t) => !t.deletedAt);
  const totalTrades = activeTrades.length;

  if (totalTrades === 0) {
    return {
      totalTrades: 0,
      wins: 0,
      losses: 0,
      breakevens: 0,
      winRate: 0,
      totalPnlAmount: 0,
      totalPnlPercentage: 0,
      profitFactor: 0,
      averageWin: 0,
      averageLoss: 0,
      avgRRRatio: 0,
      expectancy: 0,
      maxDrawdown: 0,
      ruleAdherenceRate: 0,
      validSetupRate: 0,
      topSession: 'N/A',
      topPair: 'N/A',
      topSetup: 'N/A',
    };
  }

  let wins = 0;
  let losses = 0;
  let breakevens = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let totalPnlAmount = 0;
  let totalPnlPercentage = 0;
  let sumRR = 0;
  let rulesFollowedCount = 0;
  let validSetupCount = 0;

  const sessionWins: Record<string, number> = {};
  const pairWins: Record<string, number> = {};
  const setupWins: Record<string, number> = {};

  activeTrades.forEach((t) => {
    const pnl = typeof t.pnlAmount === 'number' ? t.pnlAmount : 0;
    const pnlPct = typeof t.pnlPercentage === 'number' ? t.pnlPercentage : 0;
    const rr = typeof t.rrRatio === 'number' ? t.rrRatio : 0;

    totalPnlAmount += pnl;
    totalPnlPercentage += pnlPct;
    sumRR += rr;

    if (t.followedRules) rulesFollowedCount++;
    if (t.validSetup) validSetupCount++;

    if (t.result === 'Win') {
      wins++;
      grossProfit += Math.abs(pnl);
      sessionWins[t.marketSession] = (sessionWins[t.marketSession] || 0) + 1;
      pairWins[t.symbol] = (pairWins[t.symbol] || 0) + 1;
      if (t.setupType) setupWins[t.setupType] = (setupWins[t.setupType] || 0) + 1;
    } else if (t.result === 'Loss') {
      losses++;
      grossLoss += Math.abs(pnl);
    } else {
      breakevens++;
    }
  });

  const winRate = Number(((wins / totalTrades) * 100).toFixed(1));
  const averageWin = wins > 0 ? Number((grossProfit / wins).toFixed(2)) : 0;
  const averageLoss = losses > 0 ? Number((grossLoss / losses).toFixed(2)) : 0;
  const profitFactor = grossLoss > 0 ? Number((grossProfit / grossLoss).toFixed(2)) : grossProfit > 0 ? 99 : 0;
  const avgRRRatio = Number((sumRR / totalTrades).toFixed(2));
  
  // Expectancy = (Win Rate * Avg Win) - (Loss Rate * Avg Loss)
  const winProb = wins / totalTrades;
  const lossProb = losses / totalTrades;
  const expectancy = Number((winProb * averageWin - lossProb * averageLoss).toFixed(2));

  // Max Drawdown calculation over equity curve
  let maxDrawdown = 0;
  let peak = 0;
  let currentEquity = 10000;

  // Sort trades by date/createdAt ascending for drawdown
  const sorted = [...activeTrades].sort((a, b) => a.createdAt - b.createdAt);
  sorted.forEach((t) => {
    const pnl = typeof t.pnlAmount === 'number' ? t.pnlAmount : 0;
    currentEquity += pnl;
    if (currentEquity > peak) {
      peak = currentEquity;
    }
    const dd = peak > 0 ? ((peak - currentEquity) / peak) * 100 : 0;
    if (dd > maxDrawdown) {
      maxDrawdown = dd;
    }
  });

  const getTopKey = (obj: Record<string, number>) => {
    const entries = Object.entries(obj);
    if (entries.length === 0) return 'N/A';
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  };

  return {
    totalTrades,
    wins,
    losses,
    breakevens,
    winRate,
    totalPnlAmount: Number(totalPnlAmount.toFixed(2)),
    totalPnlPercentage: Number(totalPnlPercentage.toFixed(2)),
    profitFactor,
    averageWin,
    averageLoss,
    avgRRRatio,
    expectancy,
    maxDrawdown: Number(maxDrawdown.toFixed(1)),
    ruleAdherenceRate: Number(((rulesFollowedCount / totalTrades) * 100).toFixed(1)),
    validSetupRate: Number(((validSetupCount / totalTrades) * 100).toFixed(1)),
    topSession: getTopKey(sessionWins),
    topPair: getTopKey(pairWins),
    topSetup: getTopKey(setupWins),
  };
}

// 15-day trash retention helper
export const TRASH_RETENTION_DAYS = 15;
export const TRASH_RETENTION_MS = TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export function getDaysRemainingInBin(deletedAt?: number | null): number {
  if (!deletedAt) return TRASH_RETENTION_DAYS;
  const elapsedMs = Date.now() - deletedAt;
  const remainingMs = TRASH_RETENTION_MS - elapsedMs;
  const days = Math.ceil(remainingMs / (1000 * 60 * 60 * 24));
  return days > 0 ? days : 0;
}

export function isExpiredFromBin(deletedAt?: number | null): boolean {
  if (!deletedAt) return false;
  return Date.now() - deletedAt >= TRASH_RETENTION_MS;
}

// Sample Trades Seed matching user reference screenshot
export function getSampleSeedTrades(): Trade[] {
  const now = Date.now();
  const dayMs = 86400000;

  return [
    {
      id: 'trade-101',
      date: new Date(now - dayMs * 0.5).toISOString().split('T')[0],
      time: '09:30',
      marketSession: 'London',
      symbol: 'EUR/USD',
      marketBias: 'Bullish',
      direction: 'Buy',
      entryPrice: 1.0850,
      stopLoss: 1.0825,
      takeProfit: 1.0925,
      riskPercentage: 1,
      riskAmount: 100,
      lotSize: 0.4,
      rrRatio: 3.0,
      setupType: 'Fair Value Gap (FVG)',
      timeframe: '15m',
      emotionBeforeEntry: 'Calm',
      confidenceScore: 9,
      validSetup: true,
      followedRules: true,
      psychologyFlags: { fear: false, greed: false, revenge: false, fomo: false },
      result: 'Win',
      pnlAmount: 300,
      pnlPercentage: 3.0,
      lessonLearned: 'Patience on the 15m order block retest led to zero drawdown.',
      biggestMistake: 'None, executed according to playbook.',
      improvement: 'Hold a runner when daily bias is strongly bullish.',
      notes: 'Waited for London session open liquidity sweep before entering long.',
      createdAt: now - dayMs * 0.5,
      updatedAt: now - dayMs * 0.5,
      deletedAt: null,
    },
    {
      id: 'trade-102',
      date: new Date(now - dayMs * 1.5).toISOString().split('T')[0],
      time: '14:15',
      marketSession: 'New York',
      symbol: 'XAU/USD',
      marketBias: 'Bearish',
      direction: 'Sell',
      entryPrice: 2650.00,
      stopLoss: 2660.00,
      takeProfit: 2630.00,
      riskPercentage: 1.5,
      riskAmount: 150,
      lotSize: 0.15,
      rrRatio: 2.0,
      setupType: 'Liquidity Sweep',
      timeframe: '5m',
      emotionBeforeEntry: 'Focused',
      confidenceScore: 8,
      validSetup: true,
      followedRules: true,
      psychologyFlags: { fear: false, greed: false, revenge: false, fomo: false },
      result: 'Win',
      pnlAmount: 300,
      pnlPercentage: 3.0,
      lessonLearned: 'Gold sweeps Asian high and rejects sharply during NY morning volatility.',
      biggestMistake: 'Closed position slightly early before final TP target.',
      improvement: 'Trust predetermined take profit targets.',
      notes: 'Clean market structure shift on 5m chart.',
      createdAt: now - dayMs * 1.5,
      updatedAt: now - dayMs * 1.5,
      deletedAt: null,
    },
    {
      id: 'trade-103',
      date: new Date(now - dayMs * 2.8).toISOString().split('T')[0],
      time: '03:45',
      marketSession: 'Asia',
      symbol: 'BTC/USDT',
      marketBias: 'Bullish',
      direction: 'Buy',
      entryPrice: 92400,
      stopLoss: 91800,
      takeProfit: 93800,
      riskPercentage: 1,
      riskAmount: 100,
      lotSize: 0.1,
      rrRatio: 2.33,
      setupType: 'Break of Structure',
      timeframe: '1h',
      emotionBeforeEntry: 'Impatient',
      confidenceScore: 6,
      validSetup: true,
      followedRules: false,
      psychologyFlags: { fear: false, greed: true, revenge: false, fomo: true },
      result: 'Loss',
      pnlAmount: -100,
      pnlPercentage: -1.0,
      lessonLearned: 'Do not chase BTC breakouts during low liquidity Asian session.',
      biggestMistake: 'Entered early due to FOMO before candle closure.',
      improvement: 'Always await 1h candle confirmation.',
      notes: 'Chased price after sudden pump without waiting for pullback.',
      createdAt: now - dayMs * 2.8,
      updatedAt: now - dayMs * 2.8,
      deletedAt: null,
    },
    {
      id: 'trade-104',
      date: new Date(now - dayMs * 4.2).toISOString().split('T')[0],
      time: '08:45',
      marketSession: 'London',
      symbol: 'GBP/USD',
      marketBias: 'Bullish',
      direction: 'Buy',
      entryPrice: 1.2950,
      stopLoss: 1.2925,
      takeProfit: 1.3025,
      riskPercentage: 1,
      riskAmount: 100,
      lotSize: 0.4,
      rrRatio: 3.0,
      setupType: 'Trend Continuation',
      timeframe: '15m',
      emotionBeforeEntry: 'Calm',
      confidenceScore: 9,
      validSetup: true,
      followedRules: true,
      psychologyFlags: { fear: false, greed: false, revenge: false, fomo: false },
      result: 'Win',
      pnlAmount: 300,
      pnlPercentage: 3.0,
      lessonLearned: 'Alignment with 4H trend guarantees high probability continuation.',
      biggestMistake: 'None.',
      improvement: 'Add to position on secondary retest.',
      notes: 'London session silver bullet setup.',
      createdAt: now - dayMs * 4.2,
      updatedAt: now - dayMs * 4.2,
      deletedAt: null,
    },
    {
      id: 'trade-105-bin',
      date: new Date(now - dayMs * 6.0).toISOString().split('T')[0],
      time: '11:00',
      marketSession: 'London',
      symbol: 'USD/JPY',
      marketBias: 'Bearish',
      direction: 'Sell',
      entryPrice: 154.20,
      stopLoss: 154.60,
      takeProfit: 153.20,
      riskPercentage: 1,
      riskAmount: 100,
      lotSize: 0.25,
      rrRatio: 2.5,
      setupType: 'Pullback',
      timeframe: '15m',
      emotionBeforeEntry: 'Revenge',
      confidenceScore: 4,
      validSetup: false,
      followedRules: false,
      psychologyFlags: { fear: true, greed: false, revenge: true, fomo: false },
      result: 'Loss',
      pnlAmount: -100,
      pnlPercentage: -1.0,
      lessonLearned: 'Revenge trading after a previous loss leads to discipline breakdown.',
      biggestMistake: 'Forced trade against prevailing momentum.',
      improvement: 'Take a 30-minute break after any loss.',
      notes: 'Draft trade moved to bin.',
      createdAt: now - dayMs * 6.0,
      updatedAt: now - dayMs * 2.0,
      deletedAt: now - dayMs * 2.0, // Deleted 2 days ago, has 13 days left in bin!
    }
  ];
}
