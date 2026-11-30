import { Inject } from '@nestjs/common';
import { Args, ID, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import { IMPORT_STATUS_PUB_SUB, ImportsService } from './imports.service';
import { StatementImport } from './statement-import.type';

@Resolver(() => StatementImport)
export class ImportsResolver {
  constructor(
    private readonly importsService: ImportsService,
    @Inject(IMPORT_STATUS_PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  @Query(() => StatementImport, { nullable: true })
  statementImport(@Args('id', { type: () => ID }) id: string): Promise<StatementImport | null> {
    return this.importsService.find(id);
  }

  @Subscription(() => StatementImport, {
    filter: (payload, variables) => payload.importStatusChanged.id === variables.importId,
  })
  importStatusChanged(@Args('importId', { type: () => ID }) importId: string) {
    return this.pubSub.asyncIterableIterator(`importStatusChanged:${importId}`);
  }
}
