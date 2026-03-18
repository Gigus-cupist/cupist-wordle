import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { WordleModule } from './wordle/wordle.module';

@Module({
  imports: [DatabaseModule, WordleModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
