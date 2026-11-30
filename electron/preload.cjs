const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rentflowStorage', {
  readData: () => ipcRenderer.invoke('db:read'),
  writeData: (data) => ipcRenderer.invoke('db:write', data),
  getDbPath: () => ipcRenderer.invoke('db:path'),
  backupDb: (destPath) => ipcRenderer.invoke('db:backup', destPath),
});

