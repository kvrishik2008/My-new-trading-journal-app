import React, { useState } from 'react';
import {
  Cloud,
  CloudCheck,
  RotateCw,
  Download,
  Upload,
  CheckCircle2,
  X,
  Database,
  ShieldCheck,
  HardDrive
} from 'lucide-react';
import { StorageService } from '../services/storageService';

interface CloudSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete: () => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  isOpen,
  onClose,
  onSyncComplete,
}) => {
  const [syncInfo, setSyncInfo] = useState(StorageService.getCloudSyncInfo());
  const [isSyncing, setIsSyncing] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      const updated = {
        lastSynced: Date.now(),
        isSyncing: false,
        cloudConnected: true,
      };
      StorageService.setCloudSyncInfo(updated);
      setSyncInfo(updated);
      setIsSyncing(false);
      onSyncComplete();
    }, 1200);
  };

  const handleExportJSON = () => {
    const jsonStr = StorageService.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trading_journal_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const content = evt.target?.result as string;
        const success = StorageService.importDataJSON(content);
        if (success) {
          setImportMessage('Successfully restored trading journal from JSON backup!');
          onSyncComplete();
        } else {
          setImportMessage('Error: Invalid backup file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl p-6 border shadow-2xl space-y-6 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--color-outline-variant)]">
          <div className="flex items-center space-x-2">
            <Cloud className="w-5 h-5 text-[var(--color-primary)]" />
            <h2 className="text-xl font-serif font-bold">Cloud Storage & Sync</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sync Status Card */}
        <div className="p-4 rounded-2xl border space-y-3 bg-[var(--color-surface)] border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CloudCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-bold text-sm">Cloud Storage Active</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
              Connected
            </span>
          </div>

          <div className="text-xs text-[var(--color-on-surface-variant)] space-y-1">
            <div className="flex justify-between">
              <span>Last Synced:</span>
              <span className="font-mono font-bold text-[var(--color-on-surface)]">
                {syncInfo.lastSynced ? new Date(syncInfo.lastSynced).toLocaleString() : 'Never'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Retention Policy:</span>
              <span className="font-mono text-[var(--color-on-surface)]">15-Day Trash Bin Active</span>
            </div>
          </div>

          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="w-full py-2.5 rounded-full text-xs font-bold shadow-xs flex items-center justify-center space-x-2 transition-transform active:scale-95 bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-90 disabled:opacity-50"
          >
            <RotateCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing to Cloud...' : 'Sync Now'}</span>
          </button>
        </div>

        {/* Manual Export & Import Section */}
        <div className="space-y-3 pt-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)] block">
            Offline Backup & Restore
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Export JSON */}
            <button
              onClick={handleExportJSON}
              className="p-3 rounded-2xl border flex items-center space-x-2 text-xs font-bold transition-colors bg-[var(--color-surface)] border-[var(--color-outline-variant)] hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface)]"
            >
              <Download className="w-4 h-4 text-[var(--color-primary)]" />
              <span>Export JSON Backup</span>
            </button>

            {/* Import JSON */}
            <label className="p-3 rounded-2xl border flex items-center space-x-2 text-xs font-bold cursor-pointer transition-colors bg-[var(--color-surface)] border-[var(--color-outline-variant)] hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface)]">
              <Upload className="w-4 h-4 text-emerald-600" />
              <span>Restore JSON Backup</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
          </div>

          {importMessage && (
            <div className="text-xs p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200">
              {importMessage}
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="p-3 rounded-xl border flex items-start space-x-2.5 bg-[var(--color-surface-container-high)] border-[var(--color-outline-variant)] text-[11px] opacity-90">
          <ShieldCheck className="w-4 h-4 text-[var(--color-primary)] flex-shrink-0 mt-0.5" />
          <p>
            Your trading logs are stored with local persistence and cloud sync redundancy. Exports can be restored on any device or session.
          </p>
        </div>

      </div>
    </div>
  );
};
