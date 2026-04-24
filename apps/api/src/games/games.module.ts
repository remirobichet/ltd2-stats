import { Module } from '@nestjs/common';

import { PocketBaseModule } from '../pocketbase/pocketbase.module.js';
import { PlayersModule } from '../players/players.module.js';
import { GamesController } from './games.controller.js';
import { GamesService } from './games.service.js';

@Module({
  imports: [PlayersModule, PocketBaseModule],
  controllers: [GamesController],
  providers: [GamesService],
})
export class GamesModule {}
