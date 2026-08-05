export type MarketSession = 'London' | 'New York' | 'Asia' | 'Sydney';
export type MarketBias = 'Bullish' | 'Bearish' | 'Neutral';
export type TradeDirection = 'Buy' | 'Sell';
export type TradeResult = 'Win' | 'Loss' | 'Breakeven';
export type Emotion = 'Calm' | 'Fear' | 'Greed' | 'Overconfidence' | 'Revenge' | 'Impatient' | 'Focused';

export type SecurityType = 'Stock' | 'Option' | 'ETF' | 'Index' | 'Forex' | 'Crypto' | 'Commodity';
export type CountryRegion = 'US' | 'India' | 'UK' | 'Germany' | 'France' | 'Japan' | 'Hong Kong' | 'Australia' | 'Canada' | 'Global';

export interface OptionDetails {
  strikePrice?: number;
  optionType?: 'Call' | 'Put' | 'CE' | 'PE';
  expirationDate?: string;
  underlyingSymbol?: string;
}

export interface PsychologyFlags {
  fear: boolean;
  greed: boolean;
  revenge: boolean;
  fomo: boolean;
}

export interface AIAnalysis {
  score: number;
  strengths: string[];
  warnings: string[];
  psychologyFeedback: string;
  actionableAdvice: string;
}

export interface Trade {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  time?: string; // HH:mm
  marketSession: MarketSession;
  symbol: string; // e.g. "NVDA", "TSLA 250C", "NIFTY 24500 CE", "EUR/USD"
  securityType?: SecurityType;
  country?: CountryRegion;
  exchange?: string;
  optionDetails?: OptionDetails;
  marketBias: MarketBias;
  
  // Execution
  direction: TradeDirection;
  entryPrice: number | '';
  stopLoss: number | '';
  takeProfit: number | '';
  riskPercentage: number | '';
  riskAmount: number | '';
  lotSize: number | '';
  rrRatio: number | '';
  setupType: string;
  timeframe: string;
  
  // Psychology
  emotionBeforeEntry: Emotion;
  confidenceScore: number; // 1 to 10
  validSetup: boolean;
  followedRules: boolean;
  psychologyFlags: PsychologyFlags;
  screenshotUrl?: string;
  
  // Summary
  result: TradeResult;
  pnlAmount: number | '';
  pnlPercentage: number | '';
  lessonLearned?: string;
  biggestMistake?: string;
  improvement?: string;
  
  // Notes / Reflection
  notes?: string;
  
  // AI Feedback
  aiAnalysis?: AIAnalysis;
  
  // System / Sync metadata
  createdAt: number;
  updatedAt: number;
  deletedAt?: number | null; // null if active, timestamp if in trash bin
}

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'sand' | 'emerald' | 'amber' | 'cobalt' | 'rose' | 'slate';
export type ViewMode = 'dashboard' | 'journal_form' | 'activity_feed' | 'analytics' | 'trash_bin' | 'cloud_settings' | 'drive_sync';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'INR' | 'AUD' | 'CAD' | 'CHF' | 'USDT';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
}

export interface DriveBackupFile {
  id: string;
  name: string;
  createdTime: string;
  size?: string;
  mimeType: string;
  tradeCount?: number;
}

export interface AnalyticsSummary {
  totalTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number; // percentage e.g. 68.5
  totalPnlAmount: number;
  totalPnlPercentage: number;
  profitFactor: number;
  averageWin: number;
  averageLoss: number;
  avgRRRatio: number;
  expectancy: number;
  maxDrawdown: number;
  ruleAdherenceRate: number;
  validSetupRate: number;
  topSession: string;
  topPair: string;
  topSetup: string;
}

export interface ActivityFeedItem {
  id: string;
  type: 'trade_created' | 'trade_updated' | 'trade_deleted' | 'trade_restored' | 'ai_analyzed';
  title: string;
  description: string;
  timestamp: number;
  tradeId?: string;
  symbol?: string;
  result?: TradeResult;
  pnlAmount?: number;
}
