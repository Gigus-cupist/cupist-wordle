import { useState } from 'react';

interface NicknameScreenProps {
  onSubmit: (nickname: string) => void;
  onShowLeaderboard: () => void;
}

function NicknameScreen({ onSubmit, onShowLeaderboard }: NicknameScreenProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError('닉네임을 입력해주세요.');
      return;
    }
    if (trimmed.length < 2) {
      setError('닉네임은 2자 이상이어야 합니다.');
      return;
    }
    if (trimmed.length > 20) {
      setError('닉네임은 20자 이하여야 합니다.');
      return;
    }
    onSubmit(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="nickname-screen">
      <div className="nickname-container">
        <h1 className="logo">Wordle</h1>
        <p className="subtitle">5글자 영단어를 6번 안에 맞춰보세요!</p>
        <div className="nickname-form">
          <input
            type="text"
            className="nickname-input"
            placeholder="닉네임을 입력하세요"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              setError('');
            }}
            onKeyDown={handleKeyDown}
            maxLength={20}
            autoFocus
          />
          {error && <p className="error-message">{error}</p>}
          <button className="start-button" onClick={handleSubmit}>
            게임 시작
          </button>
          <button className="leaderboard-button" onClick={onShowLeaderboard}>
            리더보드 보기
          </button>
        </div>
        <div className="rules">
          <h3>게임 방법</h3>
          <ul>
            <li>5글자 영단어를 6번 안에 맞춰야 합니다.</li>
            <li><span className="rule-correct">초록색</span>: 정확한 위치의 정확한 글자</li>
            <li><span className="rule-present">노란색</span>: 단어에 있지만 위치가 틀린 글자</li>
            <li><span className="rule-absent">회색</span>: 단어에 없는 글자</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default NicknameScreen;
