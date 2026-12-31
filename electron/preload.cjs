const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rentflowStorage', {
  readData: () => ipcRenderer.invoke('db:read'),
  writeData: (data) => ipcRenderer.invoke('db:write', data),
  writeDataSync: (data) => ipcRenderer.sendSync('db:write-sync', data),
  getDbPath: () => ipcRenderer.invoke('db:path'),
  backupDb: () => ipcRenderer.invoke('db:backup'),
  restoreDb: () => ipcRenderer.invoke('db:restore'),
});

