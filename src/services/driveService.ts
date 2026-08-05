import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Trade, ActivityFeedItem, DriveBackupFile } from '../types';

// Initialize Firebase App lazily or reuse existing instance
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/drive.readonly');
provider.addScope('https://www.googleapis.com/auth/drive');

let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const initDriveAuth = (
  onSuccess?: (user: User, token: string) => void,
  onFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user && cachedAccessToken) {
      if (onSuccess) onSuccess(user, cachedAccessToken);
    } else {
      if (!isSigningIn) {
        cachedAccessToken = null;
        if (onFailure) onFailure();
      }
    }
  });
};

export const signInWithGoogle = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve OAuth access token from Google sign in');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getDriveAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const googleSignOut = async (): Promise<void> => {
  await signOut(auth);
  cachedAccessToken = null;
};

const DRIVE_FOLDER_NAME = 'M3_Trading_Journal_Backups';

/**
 * Finds or creates the dedicated M3 Trading Journal Backups folder in Google Drive.
 */
export async function getOrCreateDriveFolder(accessToken: string): Promise<string> {
  // Search for existing folder
  const query = encodeURIComponent(`name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!searchRes.ok) {
    throw new Error(`Failed to query Google Drive folder: ${searchRes.statusText}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Create folder if not found
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });

  if (!createRes.ok) {
    throw new Error(`Failed to create Google Drive folder: ${createRes.statusText}`);
  }

  const createData = await createRes.json();
  return createData.id;
}

/**
 * Uploads a trade journal backup JSON file to Google Drive.
 */
export async function uploadBackupToDrive(
  trades: Trade[],
  activityFeed: ActivityFeedItem[] = []
): Promise<DriveBackupFile> {
  const token = getDriveAccessToken();
  if (!token) {
    throw new Error('Google Drive access token is missing. Please sign in with Google first.');
  }

  const folderId = await getOrCreateDriveFolder(token);
  const nowStr = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `Trading_Journal_Backup_${nowStr}.json`;

  const backupData = {
    app: 'M3 Trading Journal',
    version: '2.0',
    exportTimestamp: Date.now(),
    exportDate: new Date().toISOString(),
    tradeCount: trades.length,
    trades,
    activityFeed,
  };

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
    mimeType: 'application/json',
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
  form.append('file', new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' }));

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime,size,mimeType', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to upload backup to Google Drive: ${errText}`);
  }

  const fileInfo = await res.json();
  return {
    id: fileInfo.id,
    name: fileInfo.name,
    createdTime: fileInfo.createdTime || new Date().toISOString(),
    size: fileInfo.size ? `${(parseInt(fileInfo.size) / 1024).toFixed(1)} KB` : '10 KB',
    mimeType: fileInfo.mimeType,
    tradeCount: trades.length,
  };
}

/**
 * Uploads a formatted CSV report to Google Drive.
 */
export async function uploadCSVToDrive(trades: Trade[]): Promise<DriveBackupFile> {
  const token = getDriveAccessToken();
  if (!token) {
    throw new Error('Google Drive access token is missing. Please sign in with Google first.');
  }

  const folderId = await getOrCreateDriveFolder(token);
  const dateStr = new Date().toISOString().split('T')[0];
  const fileName = `Trade_Journal_Report_${dateStr}.csv`;

  const headers = ['ID', 'Date', 'Time', 'Symbol', 'Security Type', 'Country', 'Session', 'Bias', 'Direction', 'Entry', 'SL', 'TP', 'Risk %', 'Lot Size', 'R:R', 'Result', 'P&L Amount', 'P&L %', 'Emotion', 'Setup Type', 'Notes'];
  const rows = trades.map((t) => [
    t.id,
    t.date,
    t.time || '',
    `"${t.symbol}"`,
    t.securityType || 'Stock',
    t.country || 'US',
    t.marketSession,
    t.marketBias,
    t.direction,
    t.entryPrice,
    t.stopLoss,
    t.takeProfit,
    t.riskPercentage,
    t.lotSize,
    t.rrRatio,
    t.result,
    t.pnlAmount,
    t.pnlPercentage,
    t.emotionBeforeEntry,
    `"${t.setupType}"`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
    mimeType: 'text/csv',
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
  form.append('file', new Blob([csvContent], { type: 'text/csv' }));

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime,size,mimeType', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  if (!res.ok) {
    throw new Error('Failed to upload CSV report to Google Drive');
  }

  const fileInfo = await res.json();
  return {
    id: fileInfo.id,
    name: fileInfo.name,
    createdTime: fileInfo.createdTime || new Date().toISOString(),
    size: fileInfo.size ? `${(parseInt(fileInfo.size) / 1024).toFixed(1)} KB` : '5 KB',
    mimeType: fileInfo.mimeType,
  };
}

/**
 * Lists all backup files in the user's M3 Trading Journal Backups folder in Google Drive.
 */
export async function listDriveBackups(): Promise<DriveBackupFile[]> {
  const token = getDriveAccessToken();
  if (!token) return [];

  try {
    const folderId = await getOrCreateDriveFolder(token);
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,createdTime,size,mimeType)&orderBy=createdTime desc`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) return [];

    const data = await res.json();
    return (data.files || []).map((f: any) => ({
      id: f.id,
      name: f.name,
      createdTime: f.createdTime,
      size: f.size ? `${(parseInt(f.size) / 1024).toFixed(1)} KB` : 'N/A',
      mimeType: f.mimeType,
    }));
  } catch (err) {
    console.error('Error fetching backups from Google Drive:', err);
    return [];
  }
}

/**
 * Downloads a backup file from Google Drive and returns parsed trade records.
 */
export async function downloadDriveBackup(fileId: string): Promise<{ trades: Trade[]; activityFeed?: ActivityFeedItem[] }> {
  const token = getDriveAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to download backup file from Drive (${res.statusText})`);
  }

  const data = await res.json();
  if (!data.trades || !Array.isArray(data.trades)) {
    throw new Error('Invalid backup file format: missing trades array');
  }

  return {
    trades: data.trades,
    activityFeed: data.activityFeed || [],
  };
}

/**
 * Deletes a backup file from Google Drive.
 */
export async function deleteDriveBackup(fileId: string): Promise<void> {
  const token = getDriveAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error('Failed to delete backup file from Google Drive');
  }
}
