import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Zap,
  Sparkles,
  PieChart,
  Brain,
  Award,
  Calendar,
  Layers,
  HelpCircle,
  Coins
} from 'lucide-react';
import { Trade, CurrencyCode } from '../types';
import { computeAnalytics, formatCurrencyAmount, getCurrencySymbol } from '../utils/tradeUtils';

interface PerformanceAnalyticsProps {
  trades: Trade[];
  currency?: CurrencyCode;
}

export const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({ trades, currency = 'USD' }) => {
  const activeTrades = trades.filter((t) => !t.deletedAt);
  const analytics = computeAnalytics(trades);
  const sym = getCurrencySymbol(currency as CurrencyCode);

  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Group performance by Session
  const sessionStats: Record<string, { total: number; wins: number; pnl: number }> = {};
  // Group performance by Emotion
  const emotionStats: Record<string, { total: number; wins: number; pnl: number }> = {};
  // Group performance by Setup
  const setupStats: Record<string, { total: number; wins: number; pnl: number }> = {};

  activeTrades.forEach((t) => {
    const pnl = typeof t.pnlAmount === 'number' ? t.pnlAmount : 0;
    const isWin = t.result === 'Win';

    // Session
    if (!sessionStats[t.marketSession]) {
      sessionStats[t.marketSession] = { total: 0, wins: 0, pnl: 0 };
    }
    sessionStats[t.marketSession].total++;
    if (isWin) sessionStats[t.marketSession].wins++;
    sessionStats[t.marketSession].pnl += pnl;

    // Emotion
    const emo = t.emotionBeforeEntry || 'Calm';
    if (!emotionStats[emo]) {
      emotionStats[emo] = { total: 0, wins: 0, pnl: 0 };
    }
    emotionStats[emo].total++;
    if (isWin) emotionStats[emo].wins++;
    emotionStats[emo].pnl += pnl;

    // Setup
    const stp = t.setupType || 'Fair Value Gap';
    if (!setupStats[stp]) {
      setupStats[stp] = { total: 0, wins: 0, pnl: 0 };
    }
    setupStats[stp].total++;
    if (isWin) setupStats[stp].wins++;
    setupStats[stp].pnl += pnl;
  });

  const handleGenerateAiSummary = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai-journal-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trades: activeTrades }),
      });
      if (!res.ok) throw new Error('AI summary failed');
      const data = await res.json();
      if (data.summary) {
        setAiSummary(data.summary);
      }
    } catch (e) {
      console.error(e);
      setAiSummary('Failed to generate summary. Ensure server endpoint is active.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      
      {/* HEADER BANNER */}
      <div className="rounded-3xl p-6 border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
        <div>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-[var(--color-primary)]" />
            <h1 className="text-2xl font-serif font-bold">Deep Performance Analytics</h1>
          </div>
          <p className="text-xs text-[var(--color-on-surface-variant)] mt-1">
            Quantitative analysis, psychology matrix, session win-rates, and AI trade synthesis.
          </p>
        </div>

        <button
          onClick={handleGenerateAiSummary}
          disabled={isGenerating}
          className="px-5 py-2.5 rounded-full text-xs font-bold border shadow-sm flex items-center space-x-2 transition-transform active:scale-95 bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{isGenerating ? 'Synthesizing Report...' : 'Generate AI Executive Report'}</span>
        </button>
      </div>

      {/* AI SUMMARY CARD IF GENERATED */}
      {aiSummary && (
        <div className="rounded-3xl p-6 border-2 space-y-3 bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-primary)] shadow-sm">
          <div className="flex items-center space-x-2 font-serif font-bold text-base">
            <Brain className="w-5 h-5 text-amber-500 animate-pulse" />
            <span>Gemini AI Executive Performance Diagnosis</span>
          </div>
          <div className="text-xs leading-relaxed font-serif whitespace-pre-line opacity-95">
            {aiSummary}
          </div>
        </div>
      )}

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] space-y-1">
          <span className="text-xs font-medium text-[var(--color-on-surface-variant)] block">
            Overall Win Rate
          </span>
          <div className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400">
            {analytics.winRate}%
          </div>
          <span className="text-[10px] text-[var(--color-on-surface-variant)]">
            {analytics.wins} Wins out of {analytics.totalTrades} Executions
          </span>
        </div>

        <div className="p-5 rounded-2xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] space-y-1">
          <span className="text-xs font-medium text-[var(--color-on-surface-variant)] block">
            Total Net Realized P&L
          </span>
          <div className={`text-2xl font-mono font-black ${analytics.totalPnlAmount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
            {formatCurrencyAmount(analytics.totalPnlAmount, currency as CurrencyCode, true)}
          </div>
          <span className="text-[10px] text-[var(--color-on-surface-variant)]">
            {analytics.totalPnlPercentage}% Cumulative Return
          </span>
        </div>

        <div className="p-5 rounded-2xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] space-y-1">
          <span className="text-xs font-medium text-[var(--color-on-surface-variant)] block">
            Profit Factor & Expectancy
          </span>
          <div className="text-2xl font-mono font-black text-[var(--color-on-surface)]">
            {analytics.profitFactor} PF
          </div>
          <span className="text-[10px] text-[var(--color-on-surface-variant)]">
            {formatCurrencyAmount(analytics.expectancy, currency as CurrencyCode, true)} expected value per trade
          </span>
        </div>

        <div className="p-5 rounded-2xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] space-y-1">
          <span className="text-xs font-medium text-[var(--color-on-surface-variant)] block">
            Rule Compliance Rate
          </span>
          <div className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400">
            {analytics.ruleAdherenceRate}%
          </div>
          <span className="text-[10px] text-[var(--color-on-surface-variant)]">
            Valid Setups: {analytics.validSetupRate}%
          </span>
        </div>

      </div>

      {/* DETAILED BREAKDOWN TABLES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* MARKET SESSIONS PERFORMANCE */}
        <div className="rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-[var(--color-primary)]" />
            <h2 className="text-base font-serif font-bold">Session Breakdown</h2>
          </div>

          <div className="space-y-2 text-xs">
            {Object.entries(sessionStats).map(([sName, data]) => {
              const wr = Math.round((data.wins / data.total) * 100);
              return (
                <div key={sName} className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span>{sName} Session</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">{wr}% Win Rate</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--color-surface-container-high)] overflow-hidden">
                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${wr}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-[var(--color-on-surface-variant)] font-mono">
                    <span>{data.total} trades ({data.wins}W)</span>
                    <span className={data.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {data.pnl >= 0 ? '+' : ''}${data.pnl}
                    </span>
                  </div>
                </div>
              );
            })}

            {Object.keys(sessionStats).length === 0 && (
              <div className="py-6 text-center text-xs opacity-70">No session data logged yet.</div>
            )}
          </div>
        </div>

        {/* EMOTION VS WIN RATE MATRIX */}
        <div className="rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-3">
          <div className="flex items-center space-x-2">
            <Brain className="w-4 h-4 text-[var(--color-primary)]" />
            <h2 className="text-base font-serif font-bold">Psychology Matrix</h2>
          </div>

          <div className="space-y-2 text-xs">
            {Object.entries(emotionStats).map(([eName, data]) => {
              const wr = Math.round((data.wins / data.total) * 100);
              const isDanger = eName === 'Fear' || eName === 'Greed' || eName === 'Revenge' || eName === 'Impatient';

              return (
                <div key={eName} className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center space-x-1.5">
                      <span>{eName}</span>
                      {isDanger && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-normal">
                          Emotional Trigger
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">{wr}% Win Rate</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--color-surface-container-high)] overflow-hidden">
                    <div
                      className={`h-full transition-all ${isDanger ? 'bg-amber-500' : 'bg-emerald-600'}`}
                      style={{ width: `${wr}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[var(--color-on-surface-variant)] font-mono">
                    <span>{data.total} entries</span>
                    <span className={data.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {data.pnl >= 0 ? '+' : ''}${data.pnl}
                    </span>
                  </div>
                </div>
              );
            })}

            {Object.keys(emotionStats).length === 0 && (
              <div className="py-6 text-center text-xs opacity-70">No psychology entries logged.</div>
            )}
          </div>
        </div>

        {/* SETUP STRATEGY BREAKDOWN */}
        <div className="rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[var(--color-primary)]" />
            <h2 className="text-base font-serif font-bold">Setup Strategies</h2>
          </div>

          <div className="space-y-2 text-xs">
            {Object.entries(setupStats).map(([stName, data]) => {
              const wr = Math.round((data.wins / data.total) * 100);

              return (
                <div key={stName} className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="truncate max-w-[140px]">{stName}</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">{wr}% WR</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--color-surface-container-high)] overflow-hidden">
                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${wr}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-[var(--color-on-surface-variant)] font-mono">
                    <span>{data.total} setups</span>
                    <span className={data.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {data.pnl >= 0 ? '+' : ''}${data.pnl}
                    </span>
                  </div>
                </div>
              );
            })}

            {Object.keys(setupStats).length === 0 && (
              <div className="py-6 text-center text-xs opacity-70">No setup strategies logged.</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
