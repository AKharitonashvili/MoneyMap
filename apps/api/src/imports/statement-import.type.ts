import { Field, ID, ObjectType } from '@nestjs/graphql';
import type { StatementImportStatus } from 'shared-types';

@ObjectType()
export class StatementImport implements StatementImportStatus {
  @Field(() => ID)
  id!: string;

  @Field()
  fileName!: string;

  @Field()
  source!: 'upload' | 'synthetic';

  @Field()
  status!: 'queued' | 'processing' | 'completed' | 'failed';

  @Field()
  createdAt!: string;

  @Field({ nullable: true })
  completedAt!: string | null;

  @Field({ nullable: true })
  errorMessage!: string | null;
}
