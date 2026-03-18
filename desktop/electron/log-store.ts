import * as fs from 'fs';
import * as path from 'path';

const LOG_DIR = path.join(__dirname, '..', 'dev-logs');

function getLogFilePath(): string {
  return path.join(LOG_DIR, `sql-flow-${new Date().toISOString().slice(0, 10)}.json`);
}

function ensureLogDir(): void {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

export function appendLog(log: unknown): void {
  ensureLogDir();
  const filePath = getLogFilePath();
  let logs: unknown[] = [];
  if (fs.existsSync(filePath)) {
    try {
      logs = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch { logs = []; }
  }
  logs.push(log);
  fs.writeFileSync(filePath, JSON.stringify(logs, null, 2));
}

export function readLogs(): unknown[] {
  ensureLogDir();
  const filePath = getLogFilePath();
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { return []; }
}

export function clearLogs(): void {
  ensureLogDir();
  const filePath = getLogFilePath();
  if (fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]');
  }
}
