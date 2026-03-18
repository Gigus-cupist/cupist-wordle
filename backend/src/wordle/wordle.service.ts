import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module';

interface SaveResultDto {
  nickname: string;
  word: string;
  attempts: number;
  is_solved: boolean;
}

export interface DebugInfo {
  handler: string;
  sql: string;
  params: any[];
  executionTime: number;
  rowCount: number;
  resultPreview?: any;
  timestamp: string;
}

@Injectable()
export class WordleService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async saveResult(
    dto: SaveResultDto,
    dev = false,
  ): Promise<
    { message: string } | { data: { message: string }; debug: DebugInfo }
  > {
    const { nickname, word, attempts, is_solved } = dto;
    const sql = `INSERT INTO game_results (nickname, word, attempts, is_solved) VALUES ($1, $2, $3, $4)`;
    const params = [nickname, word, attempts, is_solved];

    const start = Date.now();
    const result = await this.pool.query(sql, params);
    const executionTime = Date.now() - start;

    const data = { message: 'Result saved successfully' };

    if (dev) {
      return {
        data,
        debug: {
          handler: 'WordleController.saveResult()',
          sql,
          params,
          executionTime,
          rowCount: result.rowCount ?? 0,
          timestamp: new Date().toISOString(),
        },
      };
    }

    return data;
  }

  async getLeaderboard(dev = false) {
    const sql = `
      SELECT
        nickname,
        COUNT(*) AS total_games,
        SUM(CASE WHEN is_solved THEN 1 ELSE 0 END) AS wins,
        ROUND(
          SUM(CASE WHEN is_solved THEN 1 ELSE 0 END)::numeric / COUNT(*) * 100,
          2
        ) AS win_rate,
        ROUND(AVG(attempts)::numeric, 2) AS avg_attempts
      FROM game_results
      GROUP BY nickname
      ORDER BY win_rate DESC, avg_attempts ASC
    `;
    const params: any[] = [];

    const start = Date.now();
    const result = await this.pool.query(sql, params);
    const executionTime = Date.now() - start;

    if (dev) {
      return {
        data: result.rows,
        debug: {
          handler: 'WordleController.getLeaderboard()',
          sql,
          params,
          executionTime,
          rowCount: result.rowCount ?? 0,
          resultPreview: result.rows.slice(0, 5),
          timestamp: new Date().toISOString(),
        },
      };
    }

    return result.rows;
  }

  async getLeaderboardByWord(word: string, dev = false) {
    const sql = `
      SELECT
        nickname,
        attempts,
        is_solved,
        played_at
      FROM game_results
      WHERE word = $1
      ORDER BY attempts ASC
    `;
    const params = [word];

    const start = Date.now();
    const result = await this.pool.query(sql, params);
    const executionTime = Date.now() - start;

    if (dev) {
      return {
        data: result.rows,
        debug: {
          handler: 'WordleController.getLeaderboardByWord()',
          sql,
          params,
          executionTime,
          rowCount: result.rowCount ?? 0,
          resultPreview: result.rows.slice(0, 5),
          timestamp: new Date().toISOString(),
        },
      };
    }

    return result.rows;
  }
}
