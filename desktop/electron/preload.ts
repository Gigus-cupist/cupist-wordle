import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  openDevPanel: (): void => ipcRenderer.send('open-dev-panel'),
  sendDevLog: (log: unknown): void => ipcRenderer.send('dev-log', log),
  clearDevLogs: (): void => ipcRenderer.send('dev-clear-logs'),
});
