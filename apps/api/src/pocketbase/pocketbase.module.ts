import { Module } from '@nestjs/common';

import { PocketBaseService } from './pocketbase.service.js';

@Module({
  providers: [PocketBaseService],
  exports: [PocketBaseService],
})
export class PocketBaseModule {}
