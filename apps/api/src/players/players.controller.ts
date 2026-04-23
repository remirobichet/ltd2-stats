import { Controller, Get, Inject, Param, Post } from '@nestjs/common';

import { PlayersService } from './players.service.js';

@Controller('players')
export class PlayersController {
  constructor(
    @Inject(PlayersService)
    private readonly playersService: PlayersService,
  ) {}

  @Get(':name')
  getByName(@Param('name') name: string) {
    return this.playersService.getProfileByName(decodeURIComponent(name));
  }

  @Post(':name/refresh')
  refreshByName(@Param('name') name: string) {
    return this.playersService.getProfileByName(decodeURIComponent(name), true);
  }
}
