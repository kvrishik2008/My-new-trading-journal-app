import React, { useState, useEffect } from 'react';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  Trash2,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  ExternalLink,
  ShieldCheck,
  FolderKanban
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  initDriveAuth,
  signInWithGoogle,
  googleSignOut,
  uploadBackupToDrive,
  uploadCSVToDrive,
  listDriveBackups,
  downloadDriveBackup,
  deleteDriveBackup
} from '../services/driveService';
import { Trade, ActivityFeedItem, DriveBackupFile } from '../types';

interface DriveSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
  activityFeed: ActivityFeedItem[];
  onRestoreData: (newTrades: Trade[], newActivity?: ActivityFeedItem[]) => void;
}

export const DriveSyncModal: React.FC<DriveSyncModalProps> = ({
  isOpen,
  onClose,
  trades,
  activityFeed,
  onRestoreData,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [isExportingCSV, setIsExportingCSV] = useState<boolean>(false);
  const [backups, setBackups] = useState<DriveBackupFile[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState<boolean>(false);

  // Status banners & errors
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Confirmation Modals for Destructive/Mutating Operations
  const [fileToRestore, setFileToRestore] = useState<DriveBackupFile | null>(null);
  const [fileToDelete, setFileToDelete] = useState<DriveBackupFile | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (u, token) => {
        setUser(u);
        setAccessToken(token);
        setIsInitializing(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setIsInitializing(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && accessToken && isOpen) {
      loadBackupsList();
    }
  }, [user, accessToken, isOpen]);

  const loadBackupsList = async () => {
    setIsLoadingBackups(true);
    setErrorMessage(null);
    try {
      const list = await listDriveBackups();
      setBackups(list);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to list Google Drive backups.');
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await signInWithGoogle();
      setUser(result.user);
      setAccessToken(result.accessToken);
      setStatusMessage(`Successfully signed in as ${result.user.email}`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Google Sign-In failed or popup was closed.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await googleSignOut();
      setUser(null);
      setAccessToken(null);
      setBackups([]);
      setStatusMessage('Signed out of Google Drive.');
    } catch (err: any) {
      setErrorMessage('Failed to sign out.');
    }
  };

  const handleCreateBackup = async () => {
    if (!user || !accessToken) return;
    setIsBackingUp(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const newFile = await uploadBackupToDrive(trades, activityFeed);
      setStatusMessage(`Backup "${newFile.name}" created successfully in Google Drive!`);
      await loadBackupsList();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create backup in Google Drive.');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleExportCSV = async () => {
    if (!user || !accessToken) return;
    setIsExportingCSV(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const csvFile = await uploadCSVToDrive(trades);
      setStatusMessage(`CSV report "${csvFile.name}" exported to Google Drive!`);
      await loadBackupsList();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to export CSV report to Google Drive.');
    } finally {
      setIsExportingCSV(false);
    }
  };

  const confirmRestoreFile = async () => {
    if (!fileToRestore) return;
    setIsProcessingAction(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const backupContent = await downloadDriveBackup(fileToRestore.id);
      onRestoreData(backupContent.trades, backupContent.activityFeed);
      setStatusMessage(`Successfully restored ${backupContent.trades.length} trades from "${fileToRestore.name}"!`);
      setFileToRestore(null);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to download and restore backup file.');
    } finally {
      setIsProcessingAction(false);
    }
  };

  const confirmDeleteFile = async () => {
    if (!fileToDelete) return;
    setIsProcessingAction(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      await deleteDriveBackup(fileToDelete.id);
      setStatusMessage(`Deleted backup file "${fileToDelete.name}" from Google Drive.`);
      setFileToDelete(null);
      await loadBackupsList();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete file from Google Drive.');
    } finally {
      setIsProcessingAction(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b flex items-center justify-between bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif">Google Drive Sync & Backup</h2>
              <p className="text-xs text-[var(--color-on-surface-variant)]">
                Store trade logs, export reports, and restore datasets seamlessly
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--color-surface-container-high)] text-[var(--color-on-surface-variant)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Status Banners */}
          {statusMessage && (
            <div className="p-3.5 rounded-2xl border flex items-center space-x-3 text-xs bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-2xl border flex items-center space-x-3 text-xs bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Authentication Card */}
          {!user ? (
            <div className="p-6 rounded-2xl border text-center space-y-4 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
              <div className="inline-flex p-3 rounded-2xl bg-blue-500/10 text-blue-500">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold">Connect your Google Account</h3>
                <p className="text-xs text-[var(--color-on-surface-variant)] max-w-md mx-auto">
                  Sign in with Google to enable automatic cloud backups and report exports directly inside your personal Google Drive folder.
                </p>
              </div>

              {/* Official Google Sign-In Button */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoggingIn || isInitializing}
                  className="px-5 py-2.5 rounded-full border shadow-sm flex items-center space-x-3 text-xs font-bold transition-transform active:scale-95 bg-white text-gray-800 border-gray-300 hover:bg-gray-50 dark:bg-gray-900 dark:text-white dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <svg className="w-5 h-5" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>{isLoggingIn ? 'Connecting to Google...' : 'Sign in with Google'}</span>
                </button>
              </div>

              <div className="flex items-center justify-center space-x-1.5 text-[10px] text-[var(--color-on-surface-variant)] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Private & Secure. Your data stays in your personal Google Drive folder.</span>
              </div>
            </div>
          ) : (
            <>
              {/* Account Status Card */}
              <div className="p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
                <div className="flex items-center space-x-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'User'} className="w-10 h-10 rounded-full border border-blue-400" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                      {user.displayName ? user.displayName[0] : 'U'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold">{user.displayName || 'Google User'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
                        Connected
                      </span>
                    </div>
                    <span className="text-xs text-[var(--color-on-surface-variant)] block">{user.email}</span>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-xl border text-xs font-medium hover:bg-rose-500/10 hover:text-rose-600 border-[var(--color-outline-variant)] transition-colors"
                >
                  Sign Out
                </button>
              </div>

              {/* Action Buttons: Backup & Export */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Save JSON Backup */}
                <button
                  onClick={handleCreateBackup}
                  disabled={isBackingUp}
                  className="p-4 rounded-2xl border text-left flex items-start space-x-3 transition-transform active:scale-98 bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)] border-[var(--color-outline-variant)] hover:shadow-md"
                >
                  <CloudUpload className="w-6 h-6 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-xs flex items-center space-x-1">
                      <span>Backup Journal to Drive</span>
                      {isBackingUp && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    </div>
                    <span className="text-[11px] opacity-80 block mt-0.5">
                      Saves all {trades.length} trades & activity history as a JSON backup in Google Drive.
                    </span>
                  </div>
                </button>

                {/* Export CSV Report */}
                <button
                  onClick={handleExportCSV}
                  disabled={isExportingCSV}
                  className="p-4 rounded-2xl border text-left flex items-start space-x-3 transition-transform active:scale-98 bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)] border-[var(--color-outline-variant)] hover:shadow-md"
                >
                  <FileSpreadsheet className="w-6 h-6 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-xs flex items-center space-x-1">
                      <span>Export CSV to Drive</span>
                      {isExportingCSV && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    </div>
                    <span className="text-[11px] opacity-80 block mt-0.5">
                      Creates a clean spreadsheet CSV report file in your Drive folder.
                    </span>
                  </div>
                </button>

              </div>

              {/* Backups List */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FolderKanban className="w-4 h-4 text-blue-500" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">
                      Google Drive Backups ({backups.length})
                    </h4>
                  </div>
                  <button
                    onClick={loadBackupsList}
                    disabled={isLoadingBackups}
                    className="p-1.5 rounded-lg border text-xs flex items-center space-x-1 hover:bg-[var(--color-surface-container-high)] border-[var(--color-outline-variant)]"
                    title="Refresh Backups List"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingBackups ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {isLoadingBackups ? (
                  <div className="py-8 text-center text-xs text-[var(--color-on-surface-variant)] animate-pulse">
                    Scanning Google Drive folder...
                  </div>
                ) : backups.length === 0 ? (
                  <div className="p-6 text-center border rounded-2xl text-xs text-[var(--color-on-surface-variant)] bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
                    No backup files found in Drive folder <span className="font-mono font-bold">"M3_Trading_Journal_Backups"</span> yet. Click "Backup Journal to Drive" above to create your first backup!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {backups.map((b) => {
                      const isCSV = b.mimeType === 'text/csv' || b.name.endsWith('.csv');
                      return (
                        <div
                          key={b.id}
                          className="p-3 rounded-xl border flex items-center justify-between text-xs transition-colors bg-[var(--color-surface-container)] border-[var(--color-outline-variant)] hover:border-[var(--color-primary)]"
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            {isCSV ? (
                              <FileSpreadsheet className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <Cloud className="w-5 h-5 text-blue-500 shrink-0" />
                            )}
                            <div className="truncate">
                              <span className="font-bold truncate block">{b.name}</span>
                              <span className="text-[10px] font-mono text-[var(--color-on-surface-variant)]">
                                {new Date(b.createdTime).toLocaleString()} • {b.size}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {!isCSV && (
                              <button
                                onClick={() => setFileToRestore(b)}
                                className="px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center space-x-1 bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20"
                              >
                                <CloudDownload className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            )}
                            <button
                              onClick={() => setFileToDelete(b)}
                              className="p-1.5 rounded-lg border hover:bg-rose-500/10 hover:text-rose-600 border-[var(--color-outline-variant)]"
                              title="Delete Backup"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t flex justify-end bg-[var(--color-surface-container)] border-[var(--color-outline-variant)]">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold border border-[var(--color-outline)] hover:bg-[var(--color-surface-container-high)]"
          >
            Close
          </button>
        </div>

      </div>

      {/* CONFIRMATION DIALOG: RESTORE BACKUP */}
      {fileToRestore && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-4 bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
            <div className="flex items-center space-x-3 text-amber-500">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-base font-bold font-serif">Confirm Restore from Drive</h3>
            </div>
            <p className="text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
              Are you sure you want to restore trade history from <strong className="text-[var(--color-on-surface)]">{fileToRestore.name}</strong>? This action will merge or replace your current active trades.
            </p>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setFileToRestore(null)}
                disabled={isProcessingAction}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[var(--color-outline)] hover:bg-[var(--color-surface-container-high)]"
              >
                Cancel
              </button>
              <button
                onClick={confirmRestoreFile}
                disabled={isProcessingAction}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 flex items-center space-x-1"
              >
                {isProcessingAction && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Restore</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG: DELETE BACKUP */}
      {fileToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-4 bg-[var(--color-surface)] border-[var(--color-outline-variant)] text-[var(--color-on-surface)]">
            <div className="flex items-center space-x-3 text-rose-500">
              <Trash2 className="w-6 h-6" />
              <h3 className="text-base font-bold font-serif">Delete Drive Backup?</h3>
            </div>
            <p className="text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
              Are you sure you want to delete <strong className="text-[var(--color-on-surface)]">{fileToDelete.name}</strong> from your Google Drive? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setFileToDelete(null)}
                disabled={isProcessingAction}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[var(--color-outline)] hover:bg-[var(--color-surface-container-high)]"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteFile}
                disabled={isProcessingAction}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 flex items-center space-x-1"
              >
                {isProcessingAction && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
