import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { WordleService } from './wordle.service';

@Controller('wordle')
export class WordleController {
  constructor(private readonly wordleService: WordleService) {}

  @Post('result')
  async saveResult(
    @Body()
    body: {
      nickname: string;
      word: string;
      attempts: number;
      is_solved: boolean;
    },
    @Query('dev') dev: string,
  ) {
    return this.wordleService.saveResult(body, dev === 'true');
  }

  @Get('leaderboard')
  async getLeaderboard(@Query('dev') dev: string) {
    return this.wordleService.getLeaderboard(dev === 'true');
  }

  @Get('leaderboard/:word')
  async getLeaderboardByWord(
    @Param('word') word: string,
    @Query('dev') dev: string,
  ) {
    return this.wordleService.getLeaderboardByWord(word, dev === 'true');
  }
}
