import { Injectable } from '@nestjs/common';
import type { ApiHealthResponse } from 'shared-types';

@Injectable()
export class AppService {
  getHealth(): ApiHealthResponse {
    return {
      status: 'ok',
      service: 'moneymap-api',
      timestamp: new Date().toISOString(),
    };
  }
}
