import { Controller, Get, Inject, Param, Post } from '@nestjs/common';

import { GamesService } from './games.service.js';

@Controller()
export class GamesController {
  constructor(
    @Inject(GamesService)
    private readonly gamesService: GamesService,
  ) {}

  @Get('players/:name/games')
  getRecentGames(@Param('name') name: string) {
    return this.gamesService.getRecentGamesByPlayerName(decodeURIComponent(name));
  }

  @Post('players/:name/games/refresh')
  refreshRecentGames(@Param('name') name: string) {
    return this.gamesService.getRecentGamesByPlayerName(decodeURIComponent(name), true);
  }

  @Get('games/:id')
  getById(@Param('id') id: string) {
    return this.gamesService.getGameById(decodeURIComponent(id));
  }
}
