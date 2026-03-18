const BASE_URL = 'http://localhost:8080';

export interface WordleResult {
  nickname: string;
  word: string;
  attempts: number;
  is_solved: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  nickname: string;
  total_games: string;
  wins: string;
  win_rate: string;
  avg_attempts: string;
}

export interface DebugInfo {
  handler: string;
  sql: string;
  params: any[];
  executionTime: number;
  rowCount: number;
  resultPreview: any;
  timestamp: string;
}

export interface DevResponse<T> {
  data: T;
  debug: DebugInfo;
}

export async function submitResult(data: WordleResult, devMode?: boolean): Promise<DevResponse<void> | void> {
  const url = devMode ? `${BASE_URL}/wordle/result?dev=true` : `${BASE_URL}/wordle/result`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit result: ${response.statusText}`);
  }

  if (devMode) {
    return response.json() as Promise<DevResponse<void>>;
  }
}

export async function getLeaderboard(devMode?: boolean): Promise<DevResponse<LeaderboardEntry[]> | LeaderboardEntry[]> {
  const url = devMode ? `${BASE_URL}/wordle/leaderboard?dev=true` : `${BASE_URL}/wordle/leaderboard`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch leaderboard: ${response.statusText}`);
  }

  if (devMode) {
    return response.json() as Promise<DevResponse<LeaderboardEntry[]>>;
  }

  return response.json();
}

export async function getWordLeaderboard(word: string): Promise<LeaderboardEntry[]> {
  const response = await fetch(`${BASE_URL}/wordle/leaderboard/${word}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch word leaderboard: ${response.statusText}`);
  }

  return response.json();
}
