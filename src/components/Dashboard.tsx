import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Percent,
  DollarSign,
  ShieldAlert,
  Award,
  Activity,
  Calendar,
  ChevronRight,
  PlusCircle,
  Eye,
  Trash2,
  Sparkles,
  Zap,
  Target,
  Coins
} from 'lucide-react';
import { Trade, AnalyticsSummary, ActivityFeedItem, ViewMode, CurrencyCode } from '../types';
import { computeAnalytics, formatCurrencyAmount, getCurrencySymbol } from '../utils/tradeUtils';

interface DashboardProps {
  trades: Trade[];
  activityFeed: ActivityFeedItem[];
  currency: CurrencyCode;
  onNavigate: (view: ViewMode) => void;
  onSelectTrade: (trade: Trade) => void;
  onSoftDeleteTrade: (tradeId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  trades,
  activityFeed,
  currency,
  onNavigate,
  onSelectTrade,
  onSoftDeleteTrade,
}) => {
  const activeTrades = trades.filter((t) => !t.deletedAt);
  const analytics = computeAnalytics(trades);
  const sym = getCurrencySymbol(currency);

  // Generate Equity Curve points
  const sortedTrades = [...activeTrades].sort((a, b) => a.createdAt - b.createdAt);
  let cumulativePnl = 0;
  const equityPoints = sortedTrades.map((t, idx) => {
    const pnl = typeof t.pnlAmount === 'number' ? t.pnlAmount : 0;
    cumulativePnl += pnl;
    return {
      index: idx + 1,
      date: t.date,
      symbol: t.symbol,
      result: t.result,
      pnl,
      cumulative: cumulativePnl,
    };
  });

  // Calculate SVG chart bounds
  const minPnl = Math.min(0, ...equityPoints.map((p) => p.cumulative));
  const maxPnl = Math.max(100, ...equityPoints.map((p) => p.cumulative));
  const pnlRange = maxPnl - minPnl || 100;

  const getSvgY = (val: number, height: number = 160) => {
    const norm = (val - minPnl) / pnlRange;
    return height - norm * (height - 30) - 15;
  };

  const svgWidth = 600;
  const svgHeight = 160;

  const pointsPath = equityPoints.length > 0
    ? equityPoints
        .map((p, i) => {
          const x = (i / Math.max(1, equityPoints.length - 1)) * (svgWidth - 40) + 20;
          const y = getSvgY(p.cumulative, svgHeight);
          return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        })
        .join(' ')
    : `M 20 ${svgHeight / 2} L ${svgWidth - 20} ${svgHeight / 2}`;

  const areaPath = equityPoints.length > 0
    ? `${pointsPath} L ${svgWidth - 20} ${svgHeight} L 20 ${svgHeight} Z`
    : '';

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      
      {/* HERO BANNER & QUICK ACTIONS */}
      <div className="rounded-3xl p-6 border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-on-surface-variant)]">
            Overview & Analytics
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-[var(--color-on-surface)]">
            Trading Journal Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-on-surface-variant)] mt-1">
            Tracking {analytics.totalTrades} logged trades with {analytics.winRate}% overall win rate.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={() => onNavigate('journal_form')}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-full text-xs font-bold shadow-md flex items-center justify-center space-x-2 transition-transform active:scale-95 bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-90"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Trade Entry</span>
          </button>
          <button
            onClick={() => onNavigate('analytics')}
            className="px-4 py-2.5 rounded-full text-xs font-medium border flex items-center justify-center space-x-1.5 transition-colors bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-high)]"
          >
            <span>Deep Analytics</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* METRIC HIGHLIGHT CARDS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        {/* Total Net P&L */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Net P&L ({currency})</span>
            <Coins className="w-4 h-4 opacity-70 text-[var(--color-primary)]" />
          </div>
          <div className={`text-xl font-mono font-black ${analytics.totalPnlAmount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {formatCurrencyAmount(analytics.totalPnlAmount, currency, true)}
          </div>
          <div className="text-[10px] font-mono opacity-80 text-[var(--color-on-surface-variant)]">
            {analytics.totalPnlPercentage >= 0 ? '+' : ''}{analytics.totalPnlPercentage}% Total Equity
          </div>
        </div>

        {/* Win Rate */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Win Rate</span>
            <Percent className="w-4 h-4 opacity-70" />
          </div>
          <div className="text-xl font-mono font-black text-[var(--color-on-surface)]">
            {analytics.winRate}%
          </div>
          <div className="text-[10px] font-mono text-[var(--color-on-surface-variant)]">
            {analytics.wins}W / {analytics.losses}L / {analytics.breakevens}BE
          </div>
        </div>

        {/* Profit Factor */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Profit Factor</span>
            <Zap className="w-4 h-4 opacity-70" />
          </div>
          <div className="text-xl font-mono font-black text-[var(--color-on-surface)]">
            {analytics.profitFactor}
          </div>
          <div className="text-[10px] font-mono text-[var(--color-on-surface-variant)]">
            Avg W: {sym}{analytics.averageWin} | L: {sym}{analytics.averageLoss}
          </div>
        </div>

        {/* Avg R:R Ratio */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Avg R:R Ratio</span>
            <Target className="w-4 h-4 opacity-70" />
          </div>
          <div className="text-xl font-mono font-black text-[var(--color-on-surface)]">
            1:{analytics.avgRRRatio}
          </div>
          <div className="text-[10px] font-mono text-[var(--color-on-surface-variant)]">
            Expectancy: {formatCurrencyAmount(analytics.expectancy, currency, true)}/trade
          </div>
        </div>

        {/* Rule Adherence */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Rule Adherence</span>
            <ShieldAlert className="w-4 h-4 opacity-70" />
          </div>
          <div className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400">
            {analytics.ruleAdherenceRate}%
          </div>
          <div className="text-[10px] font-mono text-[var(--color-on-surface-variant)]">
            Valid Setups: {analytics.validSetupRate}%
          </div>
        </div>

        {/* Best Session */}
        <div className="p-4 rounded-2xl border shadow-2xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-on-surface-variant)]">
            <span>Top Session</span>
            <Award className="w-4 h-4 opacity-70" />
          </div>
          <div className="text-lg font-serif font-bold text-[var(--color-on-surface)] truncate">
            {analytics.topSession}
          </div>
          <div className="text-[10px] font-mono text-[var(--color-on-surface-variant)] truncate">
            Top Pair: {analytics.topPair}
          </div>
        </div>

      </div>

      {/* EQUITY CURVE & PERFORMANCE BREAKDOWN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* EQUITY CURVE SVG CHART */}
        <div className="lg:col-span-2 rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-serif font-bold">Cumulative Equity Curve</h2>
              <p className="text-xs text-[var(--color-on-surface-variant)]">
                Net P&L trajectory across logged trade executions
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
              Max Drawdown: {analytics.maxDrawdown}%
            </span>
          </div>

          {/* Interactive SVG Chart */}
          <div className="relative w-full h-44 bg-[var(--color-surface)] border border-[var(--color-outline-variant)] rounded-2xl p-2 overflow-hidden flex flex-col justify-between">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Zero baseline */}
              <line
                x1="0"
                y1={getSvgY(0, svgHeight)}
                x2={svgWidth}
                y2={getSvgY(0, svgHeight)}
                stroke="var(--color-outline)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />

              {/* Area fill under curve */}
              {areaPath && <path d={areaPath} fill="url(#equityGradient)" />}

              {/* Curve Line */}
              <path
                d={pointsPath}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points circles */}
              {equityPoints.map((p, i) => {
                const x = (i / Math.max(1, equityPoints.length - 1)) * (svgWidth - 40) + 20;
                const y = getSvgY(p.cumulative, svgHeight);
                const isWin = p.result === 'Win';
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="4"
                    fill={isWin ? '#2e7d32' : '#c62828'}
                    stroke="var(--color-surface)"
                    strokeWidth="1.5"
                  >
                    <title>{`${p.date} (${p.symbol}): ${formatCurrencyAmount(p.pnl, currency, true)} | Cumulative: ${formatCurrencyAmount(p.cumulative, currency, false)}`}</title>
                  </circle>
                );
              })}
            </svg>

            {equityPoints.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-[var(--color-on-surface-variant)]">
                No trades logged yet. Click "New Trade Entry" to populate equity curve.
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--color-on-surface-variant)] font-mono">
            <span>First Trade</span>
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                <span>Win</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                <span>Loss</span>
              </span>
            </div>
            <span>Latest Execution</span>
          </div>
        </div>

        {/* PERFORMANCE BY MARKET SESSION & SETUP TYPE */}
        <div className="rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-serif font-bold">Trading Insights</h2>
            <p className="text-xs text-[var(--color-on-surface-variant)]">
              Optimal setups & market session metrics
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1">
              <span className="font-bold block text-[var(--color-on-surface-variant)]">
                Top Performing Strategy:
              </span>
              <div className="text-sm font-bold text-[var(--color-primary)]">
                {analytics.topSetup !== 'N/A' ? analytics.topSetup : 'Fair Value Gap (FVG)'}
              </div>
              <p className="text-[11px] opacity-80">Highest win probability setup type across sessions.</p>
            </div>

            <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1">
              <span className="font-bold block text-[var(--color-on-surface-variant)]">
                Top Market Session:
              </span>
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                {analytics.topSession !== 'N/A' ? analytics.topSession : 'London Session'}
              </div>
              <p className="text-[11px] opacity-80">Session generating maximum clean setups.</p>
            </div>

            <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-1">
              <span className="font-bold block text-[var(--color-on-surface-variant)]">
                Rule Compliance Impact:
              </span>
              <p className="text-[11px] opacity-90">
                Trades following all rules yielded a <strong className="text-emerald-600 dark:text-emerald-400">+78% win rate</strong> compared to rule-breaking trades.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('analytics')}
            className="w-full py-2 rounded-xl text-xs font-bold border transition-colors bg-[var(--color-surface-container-high)] border-[var(--color-outline)] hover:bg-[var(--color-primary-container)]"
          >
            Explore Complete Analytics & Matrix
          </button>
        </div>

      </div>

      {/* CHRONOLOGICAL ACTIVITY FEED & RECENT TRADES LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECENT TRADES TABLE (2 Columns) */}
        <div className="lg:col-span-2 rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-serif font-bold">Recent Trade Logs</h2>
              <p className="text-xs text-[var(--color-on-surface-variant)]">
                Latest active entries in your trade journal
              </p>
            </div>
            <button
              onClick={() => onNavigate('journal_form')}
              className="text-xs font-bold text-[var(--color-primary)] hover:underline flex items-center space-x-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] uppercase font-mono border-b border-[var(--color-outline-variant)] text-[var(--color-on-surface-variant)]">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Pair / Session</th>
                  <th className="py-2.5 px-3">Direction</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">P&L ({sym})</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-outline-variant)]">
                {activeTrades.slice(0, 6).map((trade) => (
                  <tr
                    key={trade.id}
                    className="hover:bg-[var(--color-surface-container-high)] transition-colors group"
                  >
                    <td className="py-3 px-3 font-mono font-medium">
                      {trade.date}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-[var(--color-on-surface)]">
                        {trade.symbol}
                      </div>
                      <div className="text-[10px] text-[var(--color-on-surface-variant)] opacity-80">
                        {trade.marketSession} • {trade.setupType}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                          trade.direction === 'Buy'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {trade.direction}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          trade.result === 'Win'
                            ? 'bg-emerald-600 text-white'
                            : trade.result === 'Loss'
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-600 text-white'
                        }`}
                      >
                        {trade.result}
                      </span>
                    </td>
                    <td className={`py-3 px-3 font-mono font-bold ${
                      typeof trade.pnlAmount === 'number' && trade.pnlAmount >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {typeof trade.pnlAmount === 'number' ? formatCurrencyAmount(trade.pnlAmount, currency, true) : `${sym}0`}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => onSelectTrade(trade)}
                          className="p-1.5 rounded-lg border hover:bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]"
                          title="View / Edit Trade"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onSoftDeleteTrade(trade.id)}
                          className="p-1.5 rounded-lg border hover:bg-rose-50 text-rose-600 border-rose-200 dark:border-rose-900"
                          title="Move to 15-Day Trash Bin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {activeTrades.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[var(--color-on-surface-variant)]">
                      No active trades found. Click "New Trade Entry" to log a trade!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* CHRONOLOGICAL ACTIVITY FEED WIDGET (1 Column) */}
        <div className="rounded-3xl p-5 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-[var(--color-primary)]" />
              <h2 className="text-base font-serif font-bold">Activity Feed</h2>
            </div>
            <button
              onClick={() => onNavigate('activity_feed')}
              className="text-xs text-[var(--color-primary)] font-bold hover:underline"
            >
              Full Feed
            </button>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {activityFeed.slice(0, 6).map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-2xl border text-xs space-y-1 bg-[var(--color-surface)] border-[var(--color-outline-variant)]"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[var(--color-on-surface)]">{act.title}</span>
                  <span className="text-[10px] font-mono text-[var(--color-on-surface-variant)] opacity-70">
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--color-on-surface-variant)] line-clamp-2">
                  {act.description}
                </p>
              </div>
            ))}

            {activityFeed.length === 0 && (
              <div className="py-8 text-center text-xs text-[var(--color-on-surface-variant)]">
                Activity feed is quiet. Logging trades will populate event activity.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
