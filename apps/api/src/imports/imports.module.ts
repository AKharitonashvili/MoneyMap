import { Module } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { DatabaseService } from '../database/database.service';
import { ImportsController } from './imports.controller';
import { ImportsResolver } from './imports.resolver';
import { IMPORT_STATUS_PUB_SUB, ImportsService } from './imports.service';

@Module({
  controllers: [ImportsController],
  providers: [
    DatabaseService,
    // shortcut: in-memory events fit one API instance; use shared PubSub if the API is scaled out.
    { provide: IMPORT_STATUS_PUB_SUB, useValue: new PubSub() },
    ImportsService,
    ImportsResolver,
  ],
})
export class ImportsModule {}
