import { Module } from '@nestjs/common';

import { PocketBaseModule } from '../pocketbase/pocketbase.module.js';
import { PlayersController } from './players.controller.js';
import { PlayersService } from './players.service.js';

@Module({
  imports: [PocketBaseModule],
  controllers: [PlayersController],
  providers: [PlayersService],
  exports: [PlayersService],
})
export class PlayersModule {}
