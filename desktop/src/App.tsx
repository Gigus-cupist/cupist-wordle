import { useState, useCallback } from 'react';
import NicknameScreen from './components/NicknameScreen';
import WordleGame from './components/WordleGame';
import Leaderboard from './components/Leaderboard';
import DevPanel, { DevLog } from './components/DevPanel';

type Screen = 'nickname' | 'game' | 'leaderboard';

let devLogIdCounter = 0;

function App() {
  const [screen, setScreen] = useState<Screen>('nickname');
  const [nickname, setNickname] = useState('');
  const [devMode, setDevMode] = useState(false);
  const [devLogs, setDevLogs] = useState<DevLog[]>([]);
  const [devPanelOpen, setDevPanelOpen] = useState(true);

  const hasElectronAPI = typeof window !== 'undefined' && !!window.electronAPI;

  const handleNicknameSubmit = (name: string) => {
    setNickname(name);
    setScreen('game');
  };

  const handleShowLeaderboard = () => {
    setScreen('leaderboard');
  };

  const handleBackToGame = () => {
    setScreen(nickname ? 'game' : 'nickname');
  };

  const addDevLog = useCallback((log: Omit<DevLog, 'id'>) => {
    const fullLog = { ...log, id: ++devLogIdCounter };
    setDevLogs((prev) => [...prev, fullLog]);

    // 별도 윈도우로도 전달
    if (window.electronAPI) {
      window.electronAPI.sendDevLog({
        ...log,
        timestamp: log.timestamp instanceof Date ? log.timestamp.toISOString() : log.timestamp,
      });
    }
  }, []);

  const handleDevToggle = () => {
    const next = !devMode;
    setDevMode(next);
    if (next && window.electronAPI) {
      window.electronAPI.openDevPanel();
    }
  };

  const handleClearLogs = () => {
    setDevLogs([]);
    if (window.electronAPI) {
      window.electronAPI.clearDevLogs();
    }
  };

  return (
    <div className="app" style={devMode && devPanelOpen && !hasElectronAPI ? { paddingBottom: '280px' } : undefined}>
      <button
        className="dev-mode-toggle"
        onClick={handleDevToggle}
        title="Dev Mode 토글"
      >
        {devMode ? 'DEV ON' : 'DEV OFF'}
      </button>

      {screen === 'nickname' && (
        <NicknameScreen onSubmit={handleNicknameSubmit} onShowLeaderboard={handleShowLeaderboard} />
      )}
      {screen === 'game' && (
        <WordleGame
          nickname={nickname}
          onShowLeaderboard={handleShowLeaderboard}
          onGoHome={() => setScreen('nickname')}
          devMode={devMode}
          onDevLog={addDevLog}
        />
      )}
      {screen === 'leaderboard' && (
        <Leaderboard
          onBack={handleBackToGame}
          devMode={devMode}
          onDevLog={addDevLog}
        />
      )}

      {devMode && !hasElectronAPI && (
        <DevPanel
          logs={devLogs}
          onClear={handleClearLogs}
          isOpen={devPanelOpen}
          onToggle={() => setDevPanelOpen((v) => !v)}
        />
      )}
    </div>
  );
}

export default App;
