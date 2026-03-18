interface ElectronAPI {
  openDevPanel: () => void;
  sendDevLog: (log: any) => void;
  clearDevLogs: () => void;
}

interface Window {
  electronAPI?: ElectronAPI;
}
