import { useState, useEffect } from 'react';
import { getLeaderboard, LeaderboardEntry } from '../api';
import { DevLog } from './DevPanel';

interface LeaderboardProps {
  onBack: () => void;
  devMode?: boolean;
  onDevLog?: (log: Omit<DevLog, 'id'>) => void;
}

function Leaderboard({ onBack, devMode, onDevLog }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getLeaderboard(devMode);
        if (devMode && result && 'data' in result && 'debug' in result) {
          const devResult = result as { data: LeaderboardEntry[]; debug: import('../api').DebugInfo };
          setEntries(devResult.data);
          if (onDevLog) {
            onDevLog({
              method: 'GET',
              endpoint: '/wordle/leaderboard',
              handler: devResult.debug.handler,
              debug: devResult.debug,
              timestamp: new Date(),
            });
          }
        } else {
          setEntries(result as LeaderboardEntry[]);
        }
      } catch {
        setError('리더보드를 불러오는데 실패했습니다. 서버 연결을 확인해주세요.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devMode]);

  return (
    <div className="leaderboard-screen">
      <div className="leaderboard-container">
        <h1 className="logo">리더보드</h1>

        {loading && <p className="loading">불러오는 중...</p>}

        {error && (
          <div className="error-box">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && entries.length === 0 && (
          <p className="no-data">아직 기록이 없습니다. 게임을 먼저 플레이해보세요!</p>
        )}

        {!loading && !error && entries.length > 0 && (
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>순위</th>
                <th>닉네임</th>
                <th>총 게임</th>
                <th>승리</th>
                <th>승률</th>
                <th>평균 시도</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => {
                const rank = index + 1;
                return (
                  <tr key={entry.nickname} className={rank <= 3 ? `rank-${rank}` : ''}>
                    <td className="rank-cell">
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                    </td>
                    <td className="nickname-cell">{entry.nickname}</td>
                    <td>{entry.total_games}</td>
                    <td>{entry.wins}</td>
                    <td>{Number(entry.win_rate).toFixed(1)}%</td>
                    <td>{Number(entry.avg_attempts).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <button className="back-button" onClick={onBack}>
          게임으로 돌아가기
        </button>
      </div>
    </div>
  );
}

export default Leaderboard;
