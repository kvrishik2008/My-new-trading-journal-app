import React, { useState, useEffect } from 'react';
import {
  Save,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Upload,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Coins
} from 'lucide-react';
import { Search, Globe, Filter, X } from 'lucide-react';
import { Trade, MarketSession, MarketBias, TradeDirection, TradeResult, Emotion, AIAnalysis, CurrencyCode, SecurityType, CountryRegion, OptionDetails } from '../types';
import { calculateTradeMetrics, getCurrencySymbol } from '../utils/tradeUtils';
import { SECURITY_PRESETS, COUNTRY_CONFIGS, filterSymbols, SecurityPreset } from '../data/symbolsData';

interface TradingJournalFormProps {
  initialTrade?: Trade | null;
  currency?: CurrencyCode;
  onSave: (trade: Trade) => void;
  onCancel?: () => void;
}

export const TradingJournalForm: React.FC<TradingJournalFormProps> = ({
  initialTrade,
  currency = 'USD',
  onSave,
  onCancel,
}) => {
  const currencySymbol = getCurrencySymbol(currency as CurrencyCode);
  const [date, setDate] = useState<string>(
    initialTrade?.date || new Date().toISOString().split('T')[0]
  );
  const [time, setTime] = useState<string>(
    initialTrade?.time || new Date().toTimeString().substring(0, 5)
  );
  const [marketSession, setMarketSession] = useState<MarketSession>(
    initialTrade?.marketSession || 'London'
  );
  const [symbol, setSymbol] = useState<string>(initialTrade?.symbol || 'NVDA');
  const [securityType, setSecurityType] = useState<SecurityType>(initialTrade?.securityType || 'Stock');
  const [country, setCountry] = useState<CountryRegion>(initialTrade?.country || 'US');
  const [exchange, setExchange] = useState<string>(initialTrade?.exchange || 'NASDAQ');

  // Option specifics
  const [strikePrice, setStrikePrice] = useState<number | ''>(initialTrade?.optionDetails?.strikePrice || '');
  const [optionType, setOptionType] = useState<'Call' | 'Put' | 'CE' | 'PE'>(initialTrade?.optionDetails?.optionType || 'Call');
  const [expirationDate, setExpirationDate] = useState<string>(initialTrade?.optionDetails?.expirationDate || '');

  // Catalog modal state
  const [showCatalogModal, setShowCatalogModal] = useState<boolean>(false);
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogCountryFilter, setCatalogCountryFilter] = useState<CountryRegion | 'ALL'>('ALL');
  const [catalogTypeFilter, setCatalogTypeFilter] = useState<SecurityType | 'ALL'>('ALL');

  const [marketBias, setMarketBias] = useState<MarketBias>(initialTrade?.marketBias || 'Bullish');

  // Trade Execution
  const [entryPrice, setEntryPrice] = useState<number | ''>(
    typeof initialTrade?.entryPrice === 'number' ? initialTrade.entryPrice : ''
  );
  const [stopLoss, setStopLoss] = useState<number | ''>(
    typeof initialTrade?.stopLoss === 'number' ? initialTrade.stopLoss : ''
  );
  const [takeProfit, setTakeProfit] = useState<number | ''>(
    typeof initialTrade?.takeProfit === 'number' ? initialTrade.takeProfit : ''
  );
  const [riskPercentage, setRiskPercentage] = useState<number | ''>(
    typeof initialTrade?.riskPercentage === 'number' ? initialTrade.riskPercentage : 1.0
  );
  const [lotSize, setLotSize] = useState<number | ''>(
    typeof initialTrade?.lotSize === 'number' ? initialTrade.lotSize : 0.1
  );
  const [rrRatio, setRrRatio] = useState<number | ''>(
    typeof initialTrade?.rrRatio === 'number' ? initialTrade.rrRatio : ''
  );
  const [setupType, setSetupType] = useState<string>(
    initialTrade?.setupType || 'Fair Value Gap (FVG)'
  );
  const [timeframe, setTimeframe] = useState<string>(initialTrade?.timeframe || '15m');
  const [direction, setDirection] = useState<TradeDirection>(initialTrade?.direction || 'Buy');

  // Trade Psychology
  const [emotionBeforeEntry, setEmotionBeforeEntry] = useState<Emotion>(
    initialTrade?.emotionBeforeEntry || 'Calm'
  );
  const [confidenceScore, setConfidenceScore] = useState<number>(
    initialTrade?.confidenceScore || 8
  );
  const [validSetup, setValidSetup] = useState<boolean>(
    initialTrade?.validSetup !== undefined ? initialTrade.validSetup : true
  );
  const [followedRules, setFollowedRules] = useState<boolean>(
    initialTrade?.followedRules !== undefined ? initialTrade.followedRules : true
  );
  const [fear, setFear] = useState<boolean>(initialTrade?.psychologyFlags?.fear || false);
  const [greed, setGreed] = useState<boolean>(initialTrade?.psychologyFlags?.greed || false);
  const [revenge, setRevenge] = useState<boolean>(initialTrade?.psychologyFlags?.revenge || false);
  const [fomo, setFomo] = useState<boolean>(initialTrade?.psychologyFlags?.fomo || false);
  const [screenshotUrl, setScreenshotUrl] = useState<string>(initialTrade?.screenshotUrl || '');

  // Summary
  const [result, setResult] = useState<TradeResult>(initialTrade?.result || 'Win');
  const [pnlAmount, setPnlAmount] = useState<number | ''>(
    typeof initialTrade?.pnlAmount === 'number' ? initialTrade.pnlAmount : ''
  );
  const [pnlPercentage, setPnlPercentage] = useState<number | ''>(
    typeof initialTrade?.pnlPercentage === 'number' ? initialTrade.pnlPercentage : ''
  );
  const [lessonLearned, setLessonLearned] = useState<string>(initialTrade?.lessonLearned || '');
  const [biggestMistake, setBiggestMistake] = useState<string>(initialTrade?.biggestMistake || '');
  const [improvement, setImprovement] = useState<string>(initialTrade?.improvement || '');

  // Reflection Notes
  const [notes, setNotes] = useState<string>(initialTrade?.notes || '');

  // AI Analysis State
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(
    initialTrade?.aiAnalysis || null
  );
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Auto calculate metrics when entry/sl/tp/risk change
  useEffect(() => {
    if (entryPrice && stopLoss && takeProfit) {
      const calc = calculateTradeMetrics(entryPrice, stopLoss, takeProfit, direction, riskPercentage);
      if (calc.rrRatio > 0) setRrRatio(calc.rrRatio);
      if (calc.lotSize > 0) setLotSize(calc.lotSize);

      // Auto compute P&L % if not manually set
      if (result === 'Win' && calc.rrRatio > 0 && typeof riskPercentage === 'number') {
        const estPct = Number((calc.rrRatio * riskPercentage).toFixed(2));
        setPnlPercentage(estPct);
        setPnlAmount(Number((estPct * 100).toFixed(2)));
      } else if (result === 'Loss' && typeof riskPercentage === 'number') {
        setPnlPercentage(-Math.abs(riskPercentage));
        setPnlAmount(-Math.abs(riskPercentage * 100));
      } else if (result === 'Breakeven') {
        setPnlPercentage(0);
        setPnlAmount(0);
      }
    }
  }, [entryPrice, stopLoss, takeProfit, direction, riskPercentage, result]);

  const handleQuickSymbol = (sym: string) => {
    setSymbol(sym);
    const found = SECURITY_PRESETS.find((p) => p.symbol === sym);
    if (found) {
      setSecurityType(found.securityType);
      setCountry(found.country);
      setExchange(found.exchange);
    }
  };

  const handleSelectPreset = (preset: SecurityPreset) => {
    setSymbol(preset.symbol);
    setSecurityType(preset.securityType);
    setCountry(preset.country);
    setExchange(preset.exchange);

    if (preset.securityType === 'Option') {
      const match = preset.symbol.match(/\d+/);
      if (match) {
        setStrikePrice(parseInt(match[0], 10));
      }
      if (preset.symbol.endsWith('CE') || preset.symbol.endsWith('C')) {
        setOptionType(preset.symbol.endsWith('CE') ? 'CE' : 'Call');
      } else if (preset.symbol.endsWith('PE') || preset.symbol.endsWith('P')) {
        setOptionType(preset.symbol.endsWith('PE') ? 'PE' : 'Put');
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunAIAnalysis = async () => {
    setIsAnalyzing(true);
    setAiError(null);

    const payload = {
      date,
      time,
      marketSession,
      symbol,
      marketBias,
      direction,
      entryPrice,
      stopLoss,
      takeProfit,
      riskPercentage,
      lotSize,
      rrRatio,
      setupType,
      timeframe,
      emotionBeforeEntry,
      confidenceScore,
      validSetup,
      followedRules,
      psychologyFlags: { fear, greed, revenge, fomo },
      result,
      pnlAmount,
      pnlPercentage,
      lessonLearned,
      biggestMistake,
      improvement,
      notes,
    };

    try {
      const res = await fetch('/api/analyze-trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('AI analysis server request failed');
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      }
    } catch (err: any) {
      console.error(err);
      setAiError('Failed to run AI analysis. Please check network connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newTrade: Trade = {
      id: initialTrade?.id || 'trade-' + Date.now(),
      date,
      time,
      marketSession,
      symbol,
      securityType,
      country,
      exchange,
      optionDetails: securityType === 'Option' ? {
        strikePrice: typeof strikePrice === 'number' ? strikePrice : undefined,
        optionType,
        expirationDate: expirationDate || undefined,
        underlyingSymbol: symbol.split(' ')[0],
      } : undefined,
      marketBias,
      direction,
      entryPrice,
      stopLoss,
      takeProfit,
      riskPercentage,
      riskAmount: typeof riskPercentage === 'number' ? riskPercentage * 100 : '',
      lotSize,
      rrRatio,
      setupType,
      timeframe,
      emotionBeforeEntry,
      confidenceScore,
      validSetup,
      followedRules,
      psychologyFlags: { fear, greed, revenge, fomo },
      screenshotUrl,
      result,
      pnlAmount,
      pnlPercentage,
      lessonLearned,
      biggestMistake,
      improvement,
      notes,
      aiAnalysis: aiAnalysis || undefined,
      createdAt: initialTrade?.createdAt || Date.now(),
      updatedAt: Date.now(),
      deletedAt: null,
    };

    onSave(newTrade);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 transition-colors">
      
      {/* Outer Paper Container matching prompt's classic journal frame with M3 elevation */}
      <div className="rounded-3xl border shadow-md p-4 sm:p-8 space-y-6 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
        
        {/* Main Title & Subtitle */}
        <div className="text-center space-y-1 pb-4 border-b border-[var(--color-outline-variant)]">
          <h1 className="text-3xl sm:text-4xl font-serif font-black tracking-widest uppercase text-[var(--color-on-surface)]">
            TRADING JOURNAL
          </h1>
          <p className="text-sm font-medium tracking-wide text-[var(--color-on-surface-variant)]">
            Track. Improve. Repeat.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* TOP SECTION: Date, Asset Type, Country, Pair/Symbol, Market Session, Bias */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Date */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Date:
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border text-sm font-mono focus:outline-hidden focus:ring-2 bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)] focus:ring-[var(--color-primary)]"
                required
              />
            </div>

            {/* Asset / Security Type */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)] flex items-center justify-between">
                <span>Security Type:</span>
                <span className="text-[10px] font-mono text-[var(--color-primary)] font-bold">{securityType}</span>
              </label>
              <select
                value={securityType}
                onChange={(e) => setSecurityType(e.target.value as SecurityType)}
                className="w-full px-3 py-2 rounded-xl border text-sm font-bold focus:outline-hidden focus:ring-2 bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)] focus:ring-[var(--color-primary)]"
              >
                <option value="Stock">📈 Stock / Equity</option>
                <option value="Option">🎯 Options (Calls / Puts / CE / PE)</option>
                <option value="ETF">📊 ETF (Fund / Trust)</option>
                <option value="Index">🏛️ Index / Futures</option>
                <option value="Forex">💱 Forex Currency Pair</option>
                <option value="Crypto">₿ Crypto Asset</option>
                <option value="Commodity">🥇 Commodity (Gold / Oil)</option>
              </select>
            </div>

            {/* Country / Market Region */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)] flex items-center justify-between">
                <span>Country / Market:</span>
                <span className="text-xs">{COUNTRY_CONFIGS[country]?.flag}</span>
              </label>
              <select
                value={country}
                onChange={(e) => {
                  const c = e.target.value as CountryRegion;
                  setCountry(c);
                  setExchange(COUNTRY_CONFIGS[c]?.defaultExchange || 'US');
                }}
                className="w-full px-3 py-2 rounded-xl border text-sm font-bold focus:outline-hidden focus:ring-2 bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)] focus:ring-[var(--color-primary)]"
              >
                <option value="US">🇺🇸 United States (NYSE/NASDAQ/CBOE)</option>
                <option value="India">🇮🇳 India (NSE / BSE)</option>
                <option value="UK">🇬🇧 United Kingdom (LSE)</option>
                <option value="Germany">🇩🇪 Germany (XETRA / DAX)</option>
                <option value="France">🇫🇷 France (Euronext Paris)</option>
                <option value="Japan">🇯🇵 Japan (TSE / Nikkei)</option>
                <option value="Hong Kong">🇭🇰 Hong Kong (HKEX)</option>
                <option value="Australia">🇦🇺 Australia (ASX)</option>
                <option value="Canada">🇨🇦 Canada (TSX)</option>
                <option value="Global">🌐 Global / Multi-Asset</option>
              </select>
            </div>

            {/* Pair / Symbol with Catalog Trigger */}
            <div className="flex flex-col space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Symbol / Ticker:
                </label>
                <button
                  type="button"
                  onClick={() => setShowCatalogModal(true)}
                  className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
                >
                  <Search className="w-3 h-3" />
                  <span>Browse Symbols</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder={securityType === 'Option' ? 'e.g. TSLA 250C, NIFTY 24500 CE' : 'e.g. NVDA, RELIANCE, SHEL, EUR/USD'}
                  className="w-full px-3 py-2 pr-10 rounded-xl border text-sm font-bold uppercase focus:outline-hidden focus:ring-2 bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)] focus:ring-[var(--color-primary)]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCatalogModal(true)}
                  className="absolute right-2 top-2 p-1 text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
                  title="Open Stock & Security Catalog"
                >
                  <Globe className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

          {/* Quick Preset Symbols Banner */}
          <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-xs">
            <span className="text-[11px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-wider mr-1">
              Quick Presets:
            </span>
            {[
              { sym: 'NVDA', label: '🇺🇸 NVDA' },
              { sym: 'TSLA 250C', label: '🇺🇸 TSLA 250C (Opt)' },
              { sym: 'SPY', label: '🇺🇸 SPY' },
              { sym: 'RELIANCE', label: '🇮🇳 RELIANCE' },
              { sym: 'NIFTY 24500 CE', label: '🇮🇳 NIFTY CE (Opt)' },
              { sym: 'SHEL', label: '🇬🇧 SHEL' },
              { sym: 'SAP', label: '🇩🇪 SAP' },
              { sym: '7203.T', label: '🇯🇵 Toyota' },
              { sym: 'EUR/USD', label: '🌐 EUR/USD' },
              { sym: 'BTC/USDT', label: '₿ BTC' },
            ].map((p) => (
              <button
                type="button"
                key={p.sym}
                onClick={() => handleQuickSymbol(p.sym)}
                className={`text-[11px] px-2 py-1 rounded-lg border font-semibold transition-all ${
                  symbol === p.sym
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] border-[var(--color-primary)] shadow-xs'
                    : 'bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-primary-container)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* OPTION BUILDER PANEL (If Option Security Type Selected) */}
          {securityType === 'Option' && (
            <div className="p-4 rounded-2xl border space-y-3 bg-amber-500/5 border-amber-500/30 text-[var(--color-on-surface)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <span>🎯 Options Security Parameters</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20">Options Contracts</span>
                </div>
                <span className="text-[11px] font-mono text-[var(--color-on-surface-variant)]">
                  Formatted Symbol: <strong className="text-[var(--color-on-surface)] font-bold">{symbol}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {/* Strike Price */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-on-surface-variant)]">Strike Price:</label>
                  <input
                    type="number"
                    value={strikePrice}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : parseFloat(e.target.value);
                      setStrikePrice(val);
                      // Auto format symbol if basic ticker exists
                      const base = symbol.split(' ')[0] || 'TSLA';
                      if (typeof val === 'number') {
                        setSymbol(`${base} ${val}${optionType === 'CE' ? 'CE' : optionType === 'PE' ? 'PE' : optionType === 'Call' ? 'C' : 'P'}`);
                      }
                    }}
                    placeholder="e.g. 250 or 24500"
                    className="w-full px-3 py-1.5 rounded-xl border font-mono font-bold bg-[var(--color-surface)] border-[var(--color-outline)]"
                  />
                </div>

                {/* Option Type */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-on-surface-variant)]">Option Type:</label>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-xl border bg-[var(--color-surface)] border-[var(--color-outline)]">
                    {(['Call', 'Put', 'CE', 'PE'] as const).map((ot) => (
                      <button
                        type="button"
                        key={ot}
                        onClick={() => {
                          setOptionType(ot);
                          const base = symbol.split(' ')[0] || 'TSLA';
                          if (typeof strikePrice === 'number') {
                            const suffix = ot === 'CE' ? 'CE' : ot === 'PE' ? 'PE' : ot === 'Call' ? 'C' : 'P';
                            setSymbol(`${base} ${strikePrice}${suffix}`);
                          }
                        }}
                        className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                          optionType === ot
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'text-[var(--color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        {ot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Expiration Date */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-on-surface-variant)]">Expiry Date:</label>
                  <input
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border text-xs font-mono bg-[var(--color-surface)] border-[var(--color-outline)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECOND ROW: Market Session & Bias */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Market Session */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Market Session:
              </label>
              <select
                value={marketSession}
                onChange={(e) => setMarketSession(e.target.value as MarketSession)}
                className="w-full px-3 py-2 rounded-xl border text-sm font-bold focus:outline-hidden bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)]"
              >
                <option value="London">London (LSE / Forex)</option>
                <option value="New York">New York (NYSE / NASDAQ)</option>
                <option value="Asia">Asia (TSE / HKEX / NSE)</option>
                <option value="Sydney">Sydney (ASX)</option>
              </select>
            </div>

            {/* Market Bias Toggle */}
            <div className="flex flex-col space-y-1 justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Market Bias:
              </label>
              <div className="flex items-center space-x-2 bg-[var(--color-surface)] border border-[var(--color-outline)] rounded-xl p-1.5">
                <button
                  type="button"
                  onClick={() => setMarketBias('Bullish')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors ${
                    marketBias === 'Bullish'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-[var(--color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  Bullish
                </button>
                <button
                  type="button"
                  onClick={() => setMarketBias('Bearish')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors ${
                    marketBias === 'Bearish'
                      ? 'bg-rose-700 text-white shadow-xs'
                      : 'text-[var(--color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  Bearish
                </button>
              </div>
            </div>

          </div>

          <div className="text-right text-[11px] font-mono italic text-[var(--color-on-surface-variant)]">
            Discipline builds consistency.
          </div>

          {/* SECTION GRID: TRADE EXECUTION & TRADE PSYCHOLOGY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* SECTION 1: TRADE EXECUTION */}
            <div className="border rounded-2xl p-4 space-y-3 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
              <div className="text-center py-1.5 rounded-xl font-serif font-bold text-sm tracking-wider uppercase bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)]">
                TRADE EXECUTION
              </div>

              <div className="space-y-2 text-xs">
                
                {/* Entry Price */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Entry Price:</span>
                  <input
                    type="number"
                    step="any"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.0000"
                    className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  />
                </div>

                {/* Stop Loss */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Stop Loss:</span>
                  <input
                    type="number"
                    step="any"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.0000"
                    className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  />
                </div>

                {/* Take Profit */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Take Profit:</span>
                  <input
                    type="number"
                    step="any"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.0000"
                    className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  />
                </div>

                {/* Risk % */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Risk %:</span>
                  <input
                    type="number"
                    step="0.1"
                    value={riskPercentage}
                    onChange={(e) => setRiskPercentage(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="1.0"
                    className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  />
                </div>

                {/* Lot Size */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Lot Size:</span>
                  <input
                    type="number"
                    step="0.01"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.1"
                    className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  />
                </div>

                {/* R:R Ratio */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">R:R Ratio:</span>
                  <span className="w-32 px-2.5 py-1 rounded-lg border text-right font-mono font-bold bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-outline-variant)]">
                    1:{rrRatio || '0.0'}
                  </span>
                </div>

                {/* Setup Type */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Setup Type:</span>
                  <select
                    value={setupType}
                    onChange={(e) => setSetupType(e.target.value)}
                    className="w-44 px-2 py-1 rounded-lg border text-xs focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  >
                    <option value="Fair Value Gap (FVG)">Fair Value Gap (FVG)</option>
                    <option value="Liquidity Sweep">Liquidity Sweep</option>
                    <option value="Break of Structure">Break of Structure</option>
                    <option value="Trend Continuation">Trend Continuation</option>
                    <option value="Pullback Re-entry">Pullback Re-entry</option>
                    <option value="Range Bound Reversal">Range Bound Reversal</option>
                  </select>
                </div>

                {/* Timeframe */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Timeframe:</span>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-32 px-2 py-1 rounded-lg border text-xs focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                  >
                    <option value="1m">1m</option>
                    <option value="5m">5m</option>
                    <option value="15m">15m</option>
                    <option value="1h">1h</option>
                    <option value="4h">4h</option>
                    <option value="Daily">Daily</option>
                  </select>
                </div>

                {/* Direction Buy/Sell Toggle */}
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-[var(--color-on-surface-variant)]">Direction:</span>
                  <div className="flex items-center space-x-1 bg-[var(--color-surface-container-high)] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setDirection('Buy')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        direction === 'Buy'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-[var(--color-on-surface-variant)]'
                      }`}
                    >
                      Buy (Long)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirection('Sell')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        direction === 'Sell'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'text-[var(--color-on-surface-variant)]'
                      }`}
                    >
                      Sell (Short)
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* SECTION 2: TRADE PSYCHOLOGY */}
            <div className="border rounded-2xl p-4 space-y-3 bg-[var(--color-surface)] border-[var(--color-outline-variant)] flex flex-col justify-between">
              <div>
                <div className="text-center py-1.5 rounded-xl font-serif font-bold text-sm tracking-wider uppercase bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] mb-3">
                  TRADE PSYCHOLOGY
                </div>

                <div className="space-y-3 text-xs">
                  
                  {/* Emotion Before Entry */}
                  <div className="space-y-1">
                    <label className="font-bold text-[var(--color-on-surface-variant)]">
                      Emotion Before Entry:
                    </label>
                    <select
                      value={emotionBeforeEntry}
                      onChange={(e) => setEmotionBeforeEntry(e.target.value as Emotion)}
                      className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                    >
                      <option value="Calm">Calm</option>
                      <option value="Fear">Fear</option>
                      <option value="Greed">Greed</option>
                      <option value="Overconfidence">Overconfidence</option>
                      <option value="Revenge">Revenge</option>
                      <option value="Impatient">Impatient</option>
                      <option value="Focused">Focused</option>
                    </select>
                  </div>

                  {/* Confidence Score 1 to 10 */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="font-bold text-[var(--color-on-surface-variant)]">
                        Confidence Score (1-10):
                      </label>
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                        {confidenceScore} / 10
                      </span>
                    </div>
                    <div className="grid grid-cols-10 gap-1 pt-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setConfidenceScore(num)}
                          className={`py-1 rounded-md text-[11px] font-mono font-bold transition-colors ${
                            confidenceScore === num
                              ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-xs'
                              : 'bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-outline-variant)]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Was setup valid? */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-bold text-[var(--color-on-surface-variant)]">Was setup valid?</span>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center space-x-1 cursor-pointer">
                        <input
                          type="radio"
                          name="validSetup"
                          checked={validSetup === true}
                          onChange={() => setValidSetup(true)}
                          className="accent-[var(--color-primary)]"
                        />
                        <span>Yes</span>
                      </label>
                      <label className="flex items-center space-x-1 cursor-pointer">
                        <input
                          type="radio"
                          name="validSetup"
                          checked={validSetup === false}
                          onChange={() => setValidSetup(false)}
                          className="accent-[var(--color-primary)]"
                        />
                        <span>No</span>
                      </label>
                    </div>
                  </div>

                  {/* Did I follow my rules? */}
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--color-on-surface-variant)]">Did I follow my rules?</span>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center space-x-1 cursor-pointer">
                        <input
                          type="radio"
                          name="followedRules"
                          checked={followedRules === true}
                          onChange={() => setFollowedRules(true)}
                          className="accent-[var(--color-primary)]"
                        />
                        <span>Yes</span>
                      </label>
                      <label className="flex items-center space-x-1 cursor-pointer">
                        <input
                          type="radio"
                          name="followedRules"
                          checked={followedRules === false}
                          onChange={() => setFollowedRules(false)}
                          className="accent-[var(--color-primary)]"
                        />
                        <span>No</span>
                      </label>
                    </div>
                  </div>

                  {/* Checkboxes: Fear / Greed / Revenge / FOMO */}
                  <div className="pt-2 border-t border-[var(--color-outline-variant)]">
                    <span className="font-bold text-[var(--color-on-surface-variant)] block mb-1">
                      Psychological Triggers Present:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fear}
                          onChange={(e) => setFear(e.target.checked)}
                          className="rounded-sm accent-rose-600"
                        />
                        <span>Fear</span>
                      </label>
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={greed}
                          onChange={(e) => setGreed(e.target.checked)}
                          className="rounded-sm accent-amber-600"
                        />
                        <span>Greed</span>
                      </label>
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={revenge}
                          onChange={(e) => setRevenge(e.target.checked)}
                          className="rounded-sm accent-red-600"
                        />
                        <span>Revenge</span>
                      </label>
                      <label className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fomo}
                          onChange={(e) => setFomo(e.target.checked)}
                          className="rounded-sm accent-purple-600"
                        />
                        <span>FOMO</span>
                      </label>
                    </div>
                  </div>

                </div>
              </div>

              {/* Screenshot Box matching reference image dashed area */}
              <div className="mt-4 border-2 border-dashed rounded-xl p-3 text-center flex flex-col items-center justify-center min-h-28 bg-[var(--color-surface-container)] border-[var(--color-outline)]">
                {screenshotUrl ? (
                  <div className="relative w-full group">
                    <img
                      src={screenshotUrl}
                      alt="Trade Chart Screenshot"
                      className="w-full h-32 object-cover rounded-lg border border-[var(--color-outline-variant)]"
                    />
                    <button
                      type="button"
                      onClick={() => setScreenshotUrl('')}
                      className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded-full opacity-80 hover:opacity-100"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center space-y-1 py-2">
                    <ImageIcon className="w-6 h-6 text-[var(--color-on-surface-variant)] opacity-70" />
                    <span className="text-xs font-medium text-[var(--color-on-surface-variant)]">
                      Screenshot Box (Place chart screenshot here)
                    </span>
                    <span className="text-[10px] text-gray-500">Click to upload file or paste URL</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

            </div>

          </div>

          <div className="text-right text-[11px] font-mono italic text-[var(--color-on-surface-variant)]">
            One good habit can change your equity curve.
          </div>

          {/* SECTION 3: SUMMARY */}
          <div className="border rounded-2xl p-4 space-y-3 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
            <div className="text-center py-1.5 rounded-xl font-serif font-bold text-sm tracking-wider uppercase bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)]">
              SUMMARY
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              
              {/* Result Toggle: Win / Loss / Breakeven */}
              <div className="flex flex-col space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)]">
                  Result:
                </label>
                <div className="flex items-center space-x-1 bg-[var(--color-surface-container-high)] p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setResult('Win')}
                    className={`flex-1 py-1 text-xs font-bold rounded-md transition-colors ${
                      result === 'Win'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-[var(--color-on-surface-variant)]'
                    }`}
                  >
                    Win
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult('Loss')}
                    className={`flex-1 py-1 text-xs font-bold rounded-md transition-colors ${
                      result === 'Loss'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-[var(--color-on-surface-variant)]'
                    }`}
                  >
                    Loss
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult('Breakeven')}
                    className={`flex-1 py-1 text-xs font-bold rounded-md transition-colors ${
                      result === 'Breakeven'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-[var(--color-on-surface-variant)]'
                    }`}
                  >
                    BE
                  </button>
                </div>
              </div>

              {/* P&L Amount with active currency */}
              <div className="flex flex-col space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)] flex items-center justify-between">
                  <span>P&L ({currencySymbol}):</span>
                  <span className="text-[10px] font-mono text-[var(--color-primary)] font-bold uppercase">{currency}</span>
                </label>
                <input
                  type="number"
                  step="any"
                  value={pnlAmount}
                  onChange={(e) => setPnlAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder={`e.g. +300 or -100 (${currencySymbol})`}
                  className="w-full px-3 py-1.5 rounded-lg border font-mono font-bold text-sm focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                />
              </div>

              {/* P&L % */}
              <div className="flex flex-col space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)]">
                  P&L %:
                </label>
                <input
                  type="number"
                  step="any"
                  value={pnlPercentage}
                  onChange={(e) => setPnlPercentage(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. +3.0 or -1.0"
                  className="w-full px-3 py-1.5 rounded-lg border font-mono font-bold text-sm focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                />
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
              <div className="space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)]">
                  Lesson Learned:
                </label>
                <input
                  type="text"
                  value={lessonLearned}
                  onChange={(e) => setLessonLearned(e.target.value)}
                  placeholder="What did this trade teach you?"
                  className="w-full px-3 py-1.5 rounded-lg border focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)]">
                  Biggest Mistake:
                </label>
                <input
                  type="text"
                  value={biggestMistake}
                  onChange={(e) => setBiggestMistake(e.target.value)}
                  placeholder="What error occurred if any?"
                  className="w-full px-3 py-1.5 rounded-lg border focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--color-on-surface-variant)]">
                  Improvement for Next Trade:
                </label>
                <input
                  type="text"
                  value={improvement}
                  onChange={(e) => setImprovement(e.target.value)}
                  placeholder="Action item for next trade..."
                  className="w-full px-3 py-1.5 rounded-lg border focus:outline-hidden bg-[var(--color-surface-container)] border-[var(--color-outline)]"
                />
              </div>
            </div>

          </div>

          <div className="text-right text-[11px] font-mono italic text-[var(--color-on-surface-variant)]">
            Track behavior, not only profits.
          </div>

          {/* SECTION 4: TRADE REFLECTION / NOTES */}
          <div className="border rounded-2xl p-4 space-y-2 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
            <label className="font-serif font-bold text-sm tracking-wider uppercase block text-[var(--color-on-surface)]">
              Trade Reflection / Notes
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record market context, higher timeframe narrative, key level confluence, or emotional thoughts..."
              className="w-full p-3 rounded-xl border text-xs font-serif leading-relaxed focus:outline-hidden focus:ring-2 bg-[var(--color-surface-container)] border-[var(--color-outline)] text-[var(--color-on-surface)] focus:ring-[var(--color-primary)]"
            />
          </div>

          {/* AI ANALYSIS DISPLAY CARD IF GENERATED */}
          {aiAnalysis && (
            <div className="border-2 rounded-2xl p-5 space-y-3 bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-primary)] shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 font-bold text-sm">
                  <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                  <span>Gemini AI Execution Quality Review</span>
                </div>
                <span className="font-mono text-lg font-black px-3 py-0.5 rounded-full bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-outline)]">
                  Score: {aiAnalysis.score}/100
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {aiAnalysis.strengths?.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-bold flex items-center space-x-1 text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Strengths</span>
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 opacity-90">
                      {aiAnalysis.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiAnalysis.warnings?.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-bold flex items-center space-x-1 text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Risk Warnings</span>
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 opacity-90">
                      {aiAnalysis.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {aiAnalysis.psychologyFeedback && (
                <div className="text-xs pt-2 border-t border-[var(--color-outline-variant)]">
                  <span className="font-bold block mb-0.5">Psychology Insight:</span>
                  <p className="italic opacity-90">{aiAnalysis.psychologyFeedback}</p>
                </div>
              )}

              {aiAnalysis.actionableAdvice && (
                <div className="text-xs font-medium bg-[var(--color-surface)] p-2.5 rounded-xl border border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
                  <span className="font-bold text-amber-600 dark:text-amber-400 block mb-0.5">
                    Actionable Focus:
                  </span>
                  {aiAnalysis.actionableAdvice}
                </div>
              )}
            </div>
          )}

          {aiError && (
            <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200">
              {aiError}
            </div>
          )}

          {/* FORM FOOTER ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--color-outline-variant)]">
            
            {/* AI Analyze Button */}
            <button
              type="button"
              onClick={handleRunAIAnalysis}
              disabled={isAnalyzing}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-bold border flex items-center justify-center space-x-2 transition-all bg-[var(--color-surface-container-high)] border-[var(--color-outline)] text-[var(--color-on-surface)] hover:bg-[var(--color-secondary-container)] disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isAnalyzing ? 'Analyzing with AI...' : 'Analyze Trade with AI'}</span>
            </button>

            {/* Save & Cancel */}
            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-5 py-2.5 rounded-full text-xs font-medium border border-[var(--color-outline)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)]"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-2.5 rounded-full text-xs font-bold shadow-md flex items-center justify-center space-x-2 transition-transform active:scale-95 bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-90"
              >
                <Save className="w-4 h-4" />
                <span>Save Journal Entry</span>
              </button>
            </div>

          </div>

        </form>

      </div>

      {/* GLOBAL STOCKS & SECURITIES CATALOG MODAL */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh] bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
            
            {/* Catalog Header */}
            <div className="px-6 py-4 border-b flex items-center justify-between bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif">Global Securities & Stocks Directory</h3>
                  <p className="text-xs text-[var(--color-on-surface-variant)]">
                    Browse assets, stocks, options templates & market indices across countries
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="p-1.5 rounded-full hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Catalog Filters Bar */}
            <div className="p-4 border-b space-y-3 bg-[var(--color-surface-container-low)] border-[var(--color-outline-variant)]">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--color-on-surface-variant)]" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search by symbol, company name, exchange (e.g. NVDA, Reliance, TSLA Option, NIFTY, DAX)..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border text-xs font-bold focus:outline-hidden bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)]"
                />
              </div>

              {/* Country Tabs */}
              <div className="flex items-center space-x-1 overflow-x-auto pb-1 text-xs">
                <span className="text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase mr-1 shrink-0">Country:</span>
                {[
                  { id: 'ALL', label: '🌐 All Countries' },
                  { id: 'US', label: '🇺🇸 US' },
                  { id: 'India', label: '🇮🇳 India' },
                  { id: 'UK', label: '🇬🇧 UK' },
                  { id: 'Germany', label: '🇩🇪 Germany' },
                  { id: 'Japan', label: '🇯🇵 Japan' },
                  { id: 'Hong Kong', label: '🇭🇰 Hong Kong' },
                  { id: 'Australia', label: '🇦🇺 Australia' },
                  { id: 'Canada', label: '🇨🇦 Canada' },
                  { id: 'Global', label: '🌐 Forex/Crypto' },
                ].map((ct) => (
                  <button
                    type="button"
                    key={ct.id}
                    onClick={() => setCatalogCountryFilter(ct.id as any)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 transition-colors ${
                      catalogCountryFilter === ct.id
                        ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'bg-[var(--color-surface)] border border-[var(--color-outline-variant)] hover:bg-[var(--color-surface-container-high)]'
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>

              {/* Security Type Filter */}
              <div className="flex items-center space-x-1 overflow-x-auto text-xs">
                <span className="text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase mr-1 shrink-0">Type:</span>
                {(['ALL', 'Stock', 'Option', 'ETF', 'Index', 'Forex', 'Crypto', 'Commodity'] as const).map((st) => (
                  <button
                    type="button"
                    key={st}
                    onClick={() => setCatalogTypeFilter(st)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 transition-colors ${
                      catalogTypeFilter === st
                        ? 'bg-[var(--color-secondary)] text-[var(--color-on-secondary)]'
                        : 'bg-[var(--color-surface)] border border-[var(--color-outline-variant)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Catalog Presets Grid */}
            <div className="p-4 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {filterSymbols(catalogSearch, catalogCountryFilter, catalogTypeFilter).map((item) => {
                const flag = COUNTRY_CONFIGS[item.country]?.flag || '🌐';
                return (
                  <button
                    type="button"
                    key={item.symbol}
                    onClick={() => {
                      handleSelectPreset(item);
                      setShowCatalogModal(false);
                    }}
                    className="p-3 rounded-2xl border text-left transition-all hover:border-[var(--color-primary)] hover:shadow-sm bg-[var(--color-surface)] border-[var(--color-outline-variant)] flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-sm font-mono text-[var(--color-primary)] group-hover:underline">
                          {item.symbol}
                        </span>
                        <span className="text-xs">{flag}</span>
                      </div>
                      <div className="text-xs font-semibold text-[var(--color-on-surface)] truncate">
                        {item.name}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 mt-2 border-t text-[10px] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]">
                      <span className="font-bold uppercase tracking-wider">{item.exchange}</span>
                      <span className={`px-1.5 py-0.5 rounded-full font-bold ${
                        item.securityType === 'Option' ? 'bg-amber-500/10 text-amber-600' :
                        item.securityType === 'Stock' ? 'bg-blue-500/10 text-blue-600' :
                        item.securityType === 'Crypto' ? 'bg-purple-500/10 text-purple-600' :
                        'bg-gray-500/10 text-gray-600'
                      }`}>
                        {item.securityType}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Catalog Footer */}
            <div className="px-6 py-3 border-t flex items-center justify-between bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
              <span className="text-xs text-[var(--color-on-surface-variant)] font-mono">
                Showing {filterSymbols(catalogSearch, catalogCountryFilter, catalogTypeFilter).length} securities
              </span>
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="px-4 py-1.5 rounded-xl text-xs font-bold border border-[var(--color-outline)]"
              >
                Close Catalog
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
