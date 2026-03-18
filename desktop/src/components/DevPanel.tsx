import { DebugInfo } from '../api';

export interface DevLog {
  id: number;
  method: string;
  endpoint: string;
  requestBody?: any;
  handler: string;
  debug: DebugInfo;
  timestamp: Date;
}

interface DevPanelProps {
  logs: DevLog[];
  onClear: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

function DevPanel({ logs, onClear, isOpen, onToggle }: DevPanelProps) {
  return (
    <div className={`dev-panel ${isOpen ? 'dev-panel-open' : 'dev-panel-closed'}`}>
      <div className="dev-panel-bar">
        <span className="dev-panel-title">Dev Mode</span>
        <div className="dev-panel-actions">
          <button className="dev-panel-btn" onClick={onClear}>Clear</button>
          <button className="dev-panel-btn" onClick={onToggle}>
            {isOpen ? '▼' : '▲'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="dev-panel-logs">
          {logs.length === 0 && (
            <div className="dev-panel-empty">API 요청이 없습니다. 게임을 플레이하면 SQL 흐름이 표시됩니다.</div>
          )}
          {[...logs].reverse().map((log) => (
            <div key={log.id} className="dev-log-card">
              <div className="dev-log-step dev-log-http">
                <span className="dev-log-step-label">[1] HTTP Request</span>
                <span className="dev-log-step-method">{log.method}</span>
                <span className="dev-log-step-endpoint">{log.endpoint}</span>
                {log.requestBody && (
                  <span className="dev-log-step-body">{JSON.stringify(log.requestBody)}</span>
                )}
              </div>
              <div className="dev-log-step dev-log-nestjs">
                <span className="dev-log-step-label">[2] NestJS Handler</span>
                <span className="dev-log-step-handler">{log.handler}</span>
              </div>
              <div className="dev-log-step dev-log-sql">
                <span className="dev-log-step-label">[3] SQL Query</span>
                <code className="dev-log-sql-query">{log.debug.sql}</code>
                {log.debug.params.length > 0 && (
                  <span className="dev-log-sql-params">
                    params: [
                    {log.debug.params.map((p, i) => (
                      <span key={i} className="dev-log-param">
                        {typeof p === 'string' ? `"${p}"` : String(p)}
                        {i < log.debug.params.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                    ]
                  </span>
                )}
              </div>
              <div className="dev-log-step dev-log-db">
                <span className="dev-log-step-label">[4] DB Response</span>
                <span className="dev-log-step-result">
                  {log.debug.rowCount} row{log.debug.rowCount !== 1 ? 's' : ''} affected, {log.debug.executionTime}ms
                </span>
                <span className="dev-log-step-ts">{log.timestamp.toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DevPanel;
