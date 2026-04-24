import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import PocketBase from 'pocketbase';

@Injectable()
export class PocketBaseService {
  constructor(
    @Inject(ConfigService)
    private readonly configService: ConfigService,
  ) {}

  async createClient() {
    const pocketbaseUrl = this.configService.get<string>('POCKETBASE_URL');

    if (!pocketbaseUrl) {
      return null;
    }

    const pb = new PocketBase(pocketbaseUrl);
    const email = this.configService.get<string>('POCKETBASE_SUPERUSER_EMAIL');
    const password = this.configService.get<string>(
      'POCKETBASE_SUPERUSER_PASSWORD',
    );

    if (email && password) {
      await pb.collection('_superusers').authWithPassword(email, password);
    }

    return pb;
  }
}
