import { useState, useEffect, useCallback } from 'react';
import { getRandomWord, isValidWord } from '../data/words';
import { submitResult } from '../api';
import { DevLog } from './DevPanel';

interface WordleGameProps {
  nickname: string;
  onShowLeaderboard: () => void;
  onGoHome: () => void;
  devMode?: boolean;
  onDevLog?: (log: Omit<DevLog, 'id'>) => void;
}

type LetterState = 'correct' | 'present' | 'absent' | 'empty' | 'active';

interface Cell {
  letter: string;
  state: LetterState;
}

const WORD_LENGTH = 5;
const MAX_ATTEMPTS = 6;

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

function evaluateGuess(guess: string, answer: string): LetterState[] {
  const result: LetterState[] = Array(WORD_LENGTH).fill('absent');
  const answerArr = answer.split('');
  const guessArr = guess.split('');
  const answerCount: Record<string, number> = {};

  // Count letters in answer
  for (const ch of answerArr) {
    answerCount[ch] = (answerCount[ch] || 0) + 1;
  }

  // First pass: mark correct
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessArr[i] === answerArr[i]) {
      result[i] = 'correct';
      answerCount[guessArr[i]]--;
    }
  }

  // Second pass: mark present
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    if (answerCount[guessArr[i]] && answerCount[guessArr[i]] > 0) {
      result[i] = 'present';
      answerCount[guessArr[i]]--;
    }
  }

  return result;
}

function WordleGame({ nickname, onShowLeaderboard, onGoHome, devMode, onDevLog }: WordleGameProps) {
  const [answer, setAnswer] = useState(() => {
    const word = getRandomWord();
    console.log('%c[ANSWER] ' + word, 'color: #6aaa64; font-weight: bold; font-size: 16px;');
    return word;
  });
  const [grid, setGrid] = useState<Cell[][]>(() =>
    Array(MAX_ATTEMPTS).fill(null).map(() =>
      Array(WORD_LENGTH).fill(null).map(() => ({ letter: '', state: 'empty' as LetterState }))
    )
  );
  const [currentRow, setCurrentRow] = useState(0);
  const [currentCol, setCurrentCol] = useState(0);
  const [keyStates, setKeyStates] = useState<Record<string, LetterState>>({});
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [message, setMessage] = useState('');
  const [flippingRow, setFlippingRow] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState('');

  const showMessage = (msg: string, duration = 2000) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), duration);
  };

  const submitGuess = useCallback(async () => {
    if (currentCol < WORD_LENGTH) {
      showMessage('단어를 모두 입력해주세요.');
      return;
    }

    const guess = grid[currentRow].map((c) => c.letter).join('');

    if (!isValidWord(guess)) {
      showMessage('유효하지 않은 단어입니다.');
      return;
    }

    const states = evaluateGuess(guess, answer);

    // Flip animation
    setFlippingRow(currentRow);

    // Update grid after short delay for animation
    setTimeout(() => {
      setGrid((prev) => {
        const newGrid = prev.map((row) => [...row]);
        states.forEach((state, i) => {
          newGrid[currentRow][i] = { letter: guess[i], state };
        });
        return newGrid;
      });

      // Update keyboard key states
      setKeyStates((prev) => {
        const next = { ...prev };
        states.forEach((state, i) => {
          const key = guess[i];
          const current = next[key];
          if (current === 'correct') return;
          if (current === 'present' && state !== 'correct') return;
          next[key] = state;
        });
        return next;
      });

      setFlippingRow(null);

      const isWin = states.every((s) => s === 'correct');

      if (isWin) {
        setWon(true);
        setGameOver(true);
        showMessage('정답입니다! 🎉', 3000);
        const resultData = { nickname, word: answer, attempts: currentRow + 1, is_solved: true };
        submitResult(resultData, devMode).then((res) => {
          if (devMode && res && onDevLog) {
            const devRes = res as { data: void; debug: import('../api').DebugInfo };
            onDevLog({
              method: 'POST',
              endpoint: '/wordle/result',
              requestBody: resultData,
              handler: devRes.debug.handler,
              debug: devRes.debug,
              timestamp: new Date(),
            });
          }
        }).catch(() => {
          setSubmitError('결과 저장에 실패했습니다.');
        });
      } else if (currentRow + 1 >= MAX_ATTEMPTS) {
        setGameOver(true);
        showMessage(`정답은 "${answer}" 입니다.`, 4000);
        const resultData = { nickname, word: answer, attempts: MAX_ATTEMPTS, is_solved: false };
        submitResult(resultData, devMode).then((res) => {
          if (devMode && res && onDevLog) {
            const devRes = res as { data: void; debug: import('../api').DebugInfo };
            onDevLog({
              method: 'POST',
              endpoint: '/wordle/result',
              requestBody: resultData,
              handler: devRes.debug.handler,
              debug: devRes.debug,
              timestamp: new Date(),
            });
          }
        }).catch(() => {
          setSubmitError('결과 저장에 실패했습니다.');
        });
      } else {
        setCurrentRow((r) => r + 1);
        setCurrentCol(0);
      }
    }, 300);
  }, [currentCol, currentRow, grid, answer, nickname, devMode, onDevLog]);

  const handleKey = useCallback((key: string) => {
    if (gameOver) return;

    if (key === 'ENTER') {
      submitGuess();
      return;
    }

    if (key === 'BACKSPACE' || key === '⌫') {
      if (currentCol === 0) return;
      setGrid((prev) => {
        const newGrid = prev.map((row) => [...row]);
        newGrid[currentRow][currentCol - 1] = { letter: '', state: 'empty' };
        return newGrid;
      });
      setCurrentCol((c) => c - 1);
      return;
    }

    if (/^[A-Z]$/.test(key) && currentCol < WORD_LENGTH) {
      setGrid((prev) => {
        const newGrid = prev.map((row) => [...row]);
        newGrid[currentRow][currentCol] = { letter: key, state: 'active' };
        return newGrid;
      });
      setCurrentCol((c) => c + 1);
    }
  }, [gameOver, currentCol, currentRow, submitGuess]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      handleKey(key);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const handleRestart = () => {
    setAnswer(getRandomWord());
    setGrid(
      Array(MAX_ATTEMPTS).fill(null).map(() =>
        Array(WORD_LENGTH).fill(null).map(() => ({ letter: '', state: 'empty' as LetterState }))
      )
    );
    setCurrentRow(0);
    setCurrentCol(0);
    setKeyStates({});
    setGameOver(false);
    setWon(false);
    setMessage('');
    setSubmitError('');
  };

  return (
    <div className="game-screen">
      <header className="game-header">
        <h1 className="logo">Wordle</h1>
        <span className="player-name">플레이어: {nickname}</span>
      </header>

      {message && <div className="message-toast">{message}</div>}

      <div className="grid-container">
        {grid.map((row, rowIdx) => (
          <div key={rowIdx} className={`grid-row ${flippingRow === rowIdx ? 'flipping' : ''}`}>
            {row.map((cell, colIdx) => (
              <div
                key={colIdx}
                className={`grid-cell state-${cell.state}`}
                style={{ animationDelay: flippingRow === rowIdx ? `${colIdx * 100}ms` : '0ms' }}
              >
                {cell.letter}
              </div>
            ))}
          </div>
        ))}
      </div>

      {gameOver && (
        <div className="game-over-actions">
          {submitError && <p className="submit-error">{submitError}</p>}
          <div className="game-over-result">
            {won ? (
              <p className="result-won">승리! {currentRow + 1}번 만에 맞췄습니다!</p>
            ) : (
              <p className="result-lost">아쉽네요! 정답: <strong>{answer}</strong></p>
            )}
          </div>
          <div className="action-buttons">
            <button className="action-button primary" onClick={onShowLeaderboard}>
              리더보드 보기
            </button>
            <button className="action-button secondary" onClick={onGoHome}>
              다시 하기
            </button>
          </div>
        </div>
      )}

      <div className="keyboard-container">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="keyboard-row">
            {row.map((key) => (
              <button
                key={key}
                className={`key-button ${key === 'ENTER' || key === '⌫' ? 'key-wide' : ''} key-state-${keyStates[key] || 'default'}`}
                onClick={() => handleKey(key === '⌫' ? 'BACKSPACE' : key)}
                disabled={gameOver}
              >
                {key}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default WordleGame;
