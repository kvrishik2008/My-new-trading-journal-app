import React from 'react';
import {
  X,
  Edit2,
  Trash2,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Trade, CurrencyCode } from '../types';
import { formatCurrencyAmount } from '../utils/tradeUtils';

interface TradeDetailModalProps {
  trade: Trade | null;
  currency?: CurrencyCode;
  onClose: () => void;
  onEdit: (trade: Trade) => void;
  onSoftDelete: (tradeId: string) => void;
}

export const TradeDetailModal: React.FC<TradeDetailModalProps> = ({
  trade,
  currency = 'USD',
  onClose,
  onEdit,
  onSoftDelete,
}) => {
  if (!trade) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 border shadow-2xl space-y-5 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--color-outline-variant)]">
          <div className="flex items-center space-x-3">
            <span className="text-xl font-serif font-black">{trade.symbol}</span>
            {trade.securityType && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/30">
                {trade.securityType}
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                trade.result === 'Win'
                  ? 'bg-emerald-600 text-white'
                  : trade.result === 'Loss'
                  ? 'bg-rose-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {trade.result}
            </span>
            <span className="text-xs font-mono opacity-80 text-[var(--color-on-surface-variant)]">
              {trade.country ? `${trade.country} • ` : ''}{trade.marketSession} Session
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onClose();
                onEdit(trade);
              }}
              className="p-1.5 rounded-full border hover:bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)]"
              title="Edit Trade Entry"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onSoftDelete(trade.id);
                onClose();
              }}
              className="p-1.5 rounded-full border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
              title="Move to Trash Bin"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Trade Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-0.5">
            <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Date & Direction</span>
            <span className="font-bold block">{trade.date} ({trade.direction})</span>
          </div>

          <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-0.5">
            <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Entry Price</span>
            <span className="font-mono font-bold block">{trade.entryPrice || 'N/A'}</span>
          </div>

          <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-0.5">
            <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Stop / Take Profit</span>
            <span className="font-mono font-bold block">{trade.stopLoss} / {trade.takeProfit}</span>
          </div>

          <div className="p-3 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-0.5">
            <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Realized P&L</span>
            <span className={`font-mono font-bold text-sm ${typeof trade.pnlAmount === 'number' && trade.pnlAmount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {typeof trade.pnlAmount === 'number' ? formatCurrencyAmount(trade.pnlAmount, currency as CurrencyCode, true) : '$0'} ({trade.pnlPercentage}%)
            </span>
          </div>
        </div>

        {/* Setup & Psychology Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-2">
            <span className="font-bold text-[var(--color-primary)] block uppercase text-[10px] tracking-wider">
              Execution Specifications
            </span>
            <div className="space-y-1 text-xs">
              <div><strong>Setup Type:</strong> {trade.setupType}</div>
              <div><strong>Timeframe:</strong> {trade.timeframe}</div>
              <div><strong>Market Bias:</strong> {trade.marketBias}</div>
              <div><strong>Lot Size:</strong> {trade.lotSize}</div>
              <div><strong>Risk:Reward:</strong> 1:{trade.rrRatio}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-2">
            <span className="font-bold text-[var(--color-primary)] block uppercase text-[10px] tracking-wider">
              Psychology Check
            </span>
            <div className="space-y-1 text-xs">
              <div><strong>Emotion Before Entry:</strong> {trade.emotionBeforeEntry}</div>
              <div><strong>Confidence Score:</strong> {trade.confidenceScore}/10</div>
              <div><strong>Valid Setup:</strong> {trade.validSetup ? 'Yes ✅' : 'No ❌'}</div>
              <div><strong>Followed Rules:</strong> {trade.followedRules ? 'Yes ✅' : 'No ❌'}</div>
            </div>
          </div>
        </div>

        {/* Screenshot if available */}
        {trade.screenshotUrl && (
          <div className="space-y-1">
            <span className="text-xs font-bold text-[var(--color-on-surface-variant)] block">
              Chart Screenshot:
            </span>
            <img
              src={trade.screenshotUrl}
              alt="Chart Screenshot"
              className="w-full h-48 object-cover rounded-2xl border border-[var(--color-outline-variant)]"
            />
          </div>
        )}

        {/* Lessons & Notes */}
        {(trade.lessonLearned || trade.notes) && (
          <div className="p-4 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-outline-variant)] space-y-2 text-xs">
            {trade.lessonLearned && (
              <div>
                <strong className="text-[var(--color-primary)] block">Lesson Learned:</strong>
                <p>{trade.lessonLearned}</p>
              </div>
            )}
            {trade.notes && (
              <div>
                <strong className="text-[var(--color-primary)] block mt-2">Reflection / Notes:</strong>
                <p className="whitespace-pre-line italic opacity-90">{trade.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* AI Analysis if available */}
        {trade.aiAnalysis && (
          <div className="p-4 rounded-2xl border-2 space-y-2 bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-primary)] text-xs">
            <div className="flex items-center space-x-1.5 font-bold">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Gemini AI Score: {trade.aiAnalysis.score}/100</span>
            </div>
            {trade.aiAnalysis.actionableAdvice && (
              <p className="italic">{trade.aiAnalysis.actionableAdvice}</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
