import React from 'react';
import {
  Trash2,
  RotateCcw,
  AlertCircle,
  Clock,
  ShieldAlert,
  XCircle
} from 'lucide-react';
import { Trade, CurrencyCode } from '../types';
import { getDaysRemainingInBin, TRASH_RETENTION_DAYS, formatCurrencyAmount } from '../utils/tradeUtils';

interface TrashBinProps {
  trades: Trade[];
  currency?: CurrencyCode;
  onRestoreTrade: (tradeId: string) => void;
  onPermanentlyDeleteTrade: (tradeId: string) => void;
  onEmptyTrashBin: () => void;
}

export const TrashBin: React.FC<TrashBinProps> = ({
  trades,
  currency = 'USD',
  onRestoreTrade,
  onPermanentlyDeleteTrade,
  onEmptyTrashBin,
}) => {
  const binTrades = trades.filter((t) => !!t.deletedAt);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* HEADER BANNER */}
      <div className="rounded-3xl p-6 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center space-x-2">
            <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h1 className="text-2xl font-serif font-bold">Trash Bin ({TRASH_RETENTION_DAYS}-Day Retention)</h1>
          </div>

          {binTrades.length > 0 && (
            <button
              onClick={onEmptyTrashBin}
              className="px-4 py-2 rounded-full text-xs font-bold border border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center space-x-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>Empty Trash Bin</span>
            </button>
          )}
        </div>

        {/* 15-Day Policy Banner */}
        <div className="p-3.5 rounded-2xl border flex items-start space-x-3 bg-amber-500/10 border-amber-500/30 text-[var(--color-on-surface)]">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <span className="font-bold block">15-Day Storage Retention Policy:</span>
            <p className="opacity-90 leading-relaxed">
              Deleted trades remain stored safely in this bin for exactly {TRASH_RETENTION_DAYS} days before being automatically and permanently purged. You can restore any trade back to your active journal at any time before expiration.
            </p>
          </div>
        </div>
      </div>

      {/* LIST OF TRASH BIN ITEMS */}
      <div className="space-y-3">
        {binTrades.map((trade) => {
          const daysLeft = getDaysRemainingInBin(trade.deletedAt);

          return (
            <div
              key={trade.id}
              className="rounded-2xl p-4 border shadow-2xs space-y-3 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-base">{trade.symbol}</span>
                  <span className="text-xs text-[var(--color-on-surface-variant)]">
                    {trade.date} • {trade.marketSession} Session
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      trade.result === 'Win'
                        ? 'bg-emerald-600 text-white'
                        : trade.result === 'Loss'
                        ? 'bg-rose-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {trade.result}
                  </span>
                </div>

                {/* 15-day countdown badge */}
                <div className="flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {daysLeft > 0 ? `${daysLeft} days left in bin` : 'Expiring today!'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono bg-[var(--color-surface)] p-2.5 rounded-xl border border-[var(--color-outline-variant)]">
                <div>
                  <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Direction:</span>
                  <span className="font-bold">{trade.direction}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Setup:</span>
                  <span className="font-bold truncate block">{trade.setupType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-on-surface-variant)] block">P&L:</span>
                  <span className={`font-bold ${typeof trade.pnlAmount === 'number' && trade.pnlAmount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {typeof trade.pnlAmount === 'number' ? formatCurrencyAmount(trade.pnlAmount, currency as CurrencyCode, true) : '$0'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-on-surface-variant)] block">Deleted On:</span>
                  <span className="opacity-80">
                    {trade.deletedAt ? new Date(trade.deletedAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-1">
                <button
                  onClick={() => onRestoreTrade(trade.id)}
                  className="px-4 py-1.5 rounded-full text-xs font-bold border flex items-center space-x-1.5 transition-colors bg-[var(--color-primary-container)] border-[var(--color-primary)] text-[var(--color-on-primary-container)] hover:opacity-90"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Trade</span>
                </button>

                <button
                  onClick={() => onPermanentlyDeleteTrade(trade.id)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  Permanently Delete
                </button>
              </div>

            </div>
          );
        })}

        {binTrades.length === 0 && (
          <div className="p-12 text-center text-xs text-[var(--color-on-surface-variant)] rounded-3xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] space-y-2">
            <Trash2 className="w-8 h-8 mx-auto opacity-40 text-[var(--color-on-surface-variant)]" />
            <span className="font-bold block text-sm">Trash Bin is Empty</span>
            <p className="max-w-md mx-auto opacity-80">
              When you delete trade entries from your journal, they will appear here and remain stored for 15 days before automatic permanent deletion.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
