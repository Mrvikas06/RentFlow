const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// 1. Establish Secure Local AppData Database Path on User's PC
const userDataDir = app.getPath('userData');
const dbFilePath = path.join(userDataDir, 'rentflow_enterprise_db.json');

// Ensure directory exists with strict permissions
if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}

// Atomic & Safe Write to Local Disk
function saveToLocalDisk(data) {
  try {
    const tempPath = `${dbFilePath}.tmp`;
    const serialized = JSON.stringify(data, null, 2);
    // Write to temporary file first then rename atomically to prevent corruption
    fs.writeFileSync(tempPath, serialized, 'utf8');
    try {
      fs.renameSync(tempPath, dbFilePath);
    } catch (renameErr) {
      // Fallback on Windows if target file is briefly locked by AV/indexer
      fs.writeFileSync(dbFilePath, serialized, 'utf8');
    }
    return { success: true };
  } catch (err) {
    console.error('Failed to write database to disk:', err);
    return { success: false, error: err.message };
  }
}

function readFromLocalDisk() {
  try {
    if (fs.existsSync(dbFilePath)) {
      const raw = fs.readFileSync(dbFilePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to read database from disk:', err);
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
        fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), 'utf8');
        return { success: true, path: result.filePath };
      }
    } catch (err) {
      console.error('Failed to write backup:', err);
      return { success: false, error: err.message };
    }
  }
  return { success: false };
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
