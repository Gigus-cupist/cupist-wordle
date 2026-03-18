import { Module, Global, OnModuleInit, Inject, Logger } from '@nestjs/common';
import { Pool } from 'pg';

export const PG_POOL = 'PG_POOL';

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      useFactory: () => {
        return new Pool({
          host: process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.DB_PORT || '5432'),
          user: process.env.DB_USER || 'wordle',
          password: process.env.DB_PASSWORD || 'wordle1234',
          database: process.env.DB_NAME || 'wordle',
        });
      },
    },
  ],
  exports: [PG_POOL],
})
export class DatabaseModule implements OnModuleInit {
  private readonly logger = new Logger(DatabaseModule.name);

  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onModuleInit() {
    const result = await this.pool.query('SELECT NOW()');
    this.logger.log(`PostgreSQL 연결 성공 (${result.rows[0].now})`);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS game_results (
        id SERIAL PRIMARY KEY,
        nickname VARCHAR(50) NOT NULL,
        word VARCHAR(5) NOT NULL,
        attempts INT NOT NULL,
        is_solved BOOLEAN NOT NULL,
        played_at TIMESTAMP DEFAULT NOW()
      );
    `);
    this.logger.log('game_results 테이블 준비 완료');
  }
}
