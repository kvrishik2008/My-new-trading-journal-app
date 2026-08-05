import React, { useState } from 'react';
import {
  Activity,
  Search,
  Filter,
  Clock,
  Sparkles,
  PlusCircle,
  PenTool,
  Trash2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye
} from 'lucide-react';
import { ActivityFeedItem, Trade } from '../types';

interface ActivityFeedProps {
  activityFeed: ActivityFeedItem[];
  trades: Trade[];
  onSelectTradeById: (tradeId: string) => void;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activityFeed,
  trades,
  onSelectTradeById,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filteredFeed = activityFeed.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.symbol && item.symbol.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      selectedFilter === 'all' ||
      (selectedFilter === 'trades' && (item.type === 'trade_created' || item.type === 'trade_updated')) ||
      (selectedFilter === 'deleted' && (item.type === 'trade_deleted' || item.type === 'trade_restored')) ||
      (selectedFilter === 'ai' && item.type === 'ai_analyzed');

    return matchesSearch && matchesFilter;
  });

  const getItemIcon = (type: ActivityFeedItem['type']) => {
    switch (type) {
      case 'trade_created':
        return <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'trade_updated':
        return <PenTool className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'trade_deleted':
        return <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'trade_restored':
        return <RotateCcw className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'ai_analyzed':
        return <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="rounded-3xl p-6 border shadow-xs bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] space-y-2">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-[var(--color-primary)]" />
          <h1 className="text-2xl font-serif font-bold">Chronological Activity Feed</h1>
        </div>
        <p className="text-xs text-[var(--color-on-surface-variant)]">
          Audit trail of all trading journal entries, updates, bin events, and AI evaluations.
        </p>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3">
          
          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--color-on-surface-variant)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search activity by symbol or text..."
              className="w-full pl-9 pr-3 py-1.5 rounded-full border text-xs focus:outline-hidden bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-on-surface)]"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center space-x-1 text-xs w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Activity' },
              { id: 'trades', label: 'Trades' },
              { id: 'deleted', label: 'Trash / Bin' },
              { id: 'ai', label: 'AI Reviews' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                  selectedFilter === f.id
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] border-[var(--color-primary)] font-bold'
                    : 'bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* TIMELINE FEED */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--color-outline-variant)]">
        {filteredFeed.map((item) => (
          <div key={item.id} className="relative group">
            
            {/* Timeline node icon */}
            <div className="absolute -left-6 top-1 w-5 h-5 rounded-full border flex items-center justify-center bg-[var(--color-surface)] border-[var(--color-outline)] shadow-xs">
              {getItemIcon(item.type)}
            </div>

            {/* Timeline Card */}
            <div className="rounded-2xl p-4 border shadow-2xs space-y-2 transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)] group-hover:border-[var(--color-primary)]">
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm">{item.title}</span>
                  {item.symbol && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] uppercase">
                      {item.symbol}
                    </span>
                  )}
                  {item.result && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.result === 'Win'
                          ? 'bg-emerald-600 text-white'
                          : item.result === 'Loss'
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {item.result}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-1 text-[11px] font-mono text-[var(--color-on-surface-variant)]">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(item.timestamp).toLocaleString()}</span>
                </div>
              </div>

              <p className="text-xs text-[var(--color-on-surface-variant)]">
                {item.description}
              </p>

              {item.tradeId && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => onSelectTradeById(item.tradeId!)}
                    className="px-3 py-1 rounded-xl text-[11px] font-bold border flex items-center space-x-1 transition-colors bg-[var(--color-surface)] border-[var(--color-outline)] text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View Trade Detail</span>
                  </button>
                </div>
              )}

            </div>

          </div>
        ))}

        {filteredFeed.length === 0 && (
          <div className="p-8 text-center text-xs text-[var(--color-on-surface-variant)] rounded-2xl border bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
            No activity records match your search filter.
          </div>
        )}
      </div>

    </div>
  );
};
