import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { GamesModule } from './games/games.module.js';
import { HealthController } from './health.controller.js';
import { PlayersModule } from './players/players.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env'],
    }),
    PlayersModule,
    GamesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
