const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// 1. Establish Secure Local AppData Database Path on User's PC
const userDataDir = app.getPath('userData');
const dbFilePath = path.join(userDataDir, 'rentflow_enterprise_db.json');
const dbBackupPath = `${dbFilePath}.bak`;

// Ensure directory exists with strict permissions
if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true, mode: 0o700 });
}

function isValidDatabasePayload(data) {
  return (
    data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Array.isArray(data.rooms) &&
    Array.isArray(data.tenants) &&
    Array.isArray(data.invoices) &&
    Array.isArray(data.payments)
  );
}

// Atomic & Safe Write to Local Disk (with rolling .bak recovery copy)
function saveToLocalDisk(data) {
  try {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { success: false, error: 'Invalid database payload' };
    }
    const savedAt = new Date().toISOString();
    const payload = { ...data, lastUpdated: data.lastUpdated || savedAt };
    const serialized = JSON.stringify(payload, null, 2);
    const tempPath = `${dbFilePath}.tmp`;

    // Write to temporary file first with restricted permissions
    fs.writeFileSync(tempPath, serialized, { encoding: 'utf8', mode: 0o600 });

    // Preserve previous valid DB as rolling .bak before overwriting
    if (fs.existsSync(dbFilePath)) {
      try {
        fs.copyFileSync(dbFilePath, dbBackupPath);
      } catch (bakErr) {
        console.warn('Could not update rolling .bak file:', bakErr);
      }
    }

    // Rename atomically to prevent partial/corrupted writes
    try {
      fs.renameSync(tempPath, dbFilePath);
    } catch (renameErr) {
      // Fallback on Windows if target file is briefly locked by AV/indexer
      fs.writeFileSync(dbFilePath, serialized, { encoding: 'utf8', mode: 0o600 });
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      } catch (_) {
        // ignore cleanup error
      }
    }
    return { success: true, savedAt, path: dbFilePath };
  } catch (err) {
    console.error('Failed to write database to disk:', err);
    return { success: false, error: err.message };
  }
}

function readJsonFileSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      if (!raw || !raw.trim()) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error(`Failed to read database file (${filePath}):`, err);
  }
  return null;
}

function readFromLocalDisk() {
  const primary = readJsonFileSafe(dbFilePath);
  if (primary) return primary;

  // Automatic fallback to rolling backup if primary file is missing/corrupted
  const backup = readJsonFileSafe(dbBackupPath);
  if (backup) {
    console.warn('Recovered database from rolling backup file.');
    saveToLocalDisk(backup);
    return backup;
  }
  return null;
}

// IPC Handlers for Safe Main-World Communication
ipcMain.handle('db:read', async () => {
  return readFromLocalDisk();
});

ipcMain.handle('db:write', async (_, data) => {
  return saveToLocalDisk(data);
});

ipcMain.on('db:write-sync', (event, data) => {
  event.returnValue = saveToLocalDisk(data);
});

ipcMain.handle('db:path', async () => {
  return dbFilePath;
});

ipcMain.handle('db:backup', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Backup RentFlow Enterprise Database',
    defaultPath: `rentflow_backup_${new Date().toISOString().split('T')[0]}.json`,
    filters: [{ name: 'JSON Database Backup', extensions: ['json'] }],
  });

  if (!result.canceled && result.filePath) {
    try {
      const data = readFromLocalDisk();
      if (data) {
        fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
        return { success: true, path: result.filePath };
      }
      return { success: false, error: 'No saved data found to backup.' };
    } catch (err) {
      console.error('Failed to write backup:', err);
      return { success: false, error: err.message };
    }
  }
  return { success: false, canceled: true };
});

ipcMain.handle('db:restore', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Restore RentFlow Database Backup',
    properties: ['openFile'],
    filters: [{ name: 'JSON Database Backup', extensions: ['json'] }],
  });

  if (!result.canceled && result.filePaths && result.filePaths[0]) {
    try {
      const parsed = readJsonFileSafe(result.filePaths[0]);
      if (!isValidDatabasePayload(parsed)) {
        return { success: false, error: 'Selected file is not a valid RentFlow backup.' };
      }
      const restored = { ...parsed, isWiped: false, lastUpdated: new Date().toISOString() };
      const writeResult = saveToLocalDisk(restored);
      if (!writeResult.success) {
        return { success: false, error: writeResult.error };
      }
      return { success: true, data: restored, path: result.filePaths[0], savedAt: writeResult.savedAt };
    } catch (err) {
      console.error('Failed to restore backup:', err);
      return { success: false, error: err.message };
    }
  }
  return { success: false, canceled: true };
});

function createWindow() {
  const possibleIcons = [
    path.join(__dirname, '../public/favicon.ico'),
    path.join(__dirname, '../dist/favicon.ico'),
    path.join(__dirname, '../public/favicon.png'),
    path.join(__dirname, '../dist/favicon.png'),
  ];
  const iconPath = possibleIcons.find((p) => fs.existsSync(p));

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 720,
    title: 'RentFlow — Enterprise Rental Property Management',
    backgroundColor: '#191719',
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
    show: false,
  });

  Menu.setApplicationMenu(null);

  // Security: Prevent window opening external URLs without authorization
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const parsed = new URL(navigationUrl);
    if (parsed.protocol !== 'file:' && parsed.origin !== 'http://localhost:5173') {
      event.preventDefault();
    }
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
