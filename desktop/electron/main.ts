import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { appendLog, readLogs, clearLogs } from './log-store';

const isDev = process.env.NODE_ENV !== 'production';

let mainWindow: BrowserWindow | null = null;
let devPanelWindow: BrowserWindow | null = null;

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'Wordle',
    resizable: true,
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    devPanelWindow?.close();
  });
}

function sendToDevPanel(message: Record<string, unknown>): void {
  if (devPanelWindow && !devPanelWindow.isDestroyed()) {
    devPanelWindow.webContents.executeJavaScript(
      `window.postMessage(${JSON.stringify(message)}, '*');`
    );
  }
}

function createDevPanelWindow(): void {
  if (devPanelWindow) {
    devPanelWindow.focus();
    return;
  }

  devPanelWindow = new BrowserWindow({
    width: 700,
    height: 500,
    title: 'Wordle - Dev Panel',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    resizable: true,
  });

  devPanelWindow.loadFile(path.join(__dirname, '../electron/dev-panel.html'));

  devPanelWindow.on('closed', () => {
    devPanelWindow = null;
  });
}

function registerIpcHandlers(): void {
  ipcMain.on('open-dev-panel', () => {
    createDevPanelWindow();
    setTimeout(() => {
      const history = readLogs();
      for (const log of history) {
        sendToDevPanel({ type: 'dev-log', payload: log });
      }
    }, 500);
  });

  ipcMain.on('dev-log', (_event, log) => {
    appendLog(log);
    sendToDevPanel({ type: 'dev-log', payload: log });
  });

  ipcMain.on('dev-clear-logs', () => {
    clearLogs();
    sendToDevPanel({ type: 'dev-clear' });
  });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
