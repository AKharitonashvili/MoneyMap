import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { StatementImportStatus } from 'shared-types';
import { MAX_STATEMENT_BYTES, ImportsService } from './imports.service';

@Controller('imports')
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_STATEMENT_BYTES, files: 1, parts: 2 } }))
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('source') source?: string,
  ): Promise<StatementImportStatus> {
    return this.importsService.create(file, source);
  }

  @Get('latest')
  getLatest(): Promise<StatementImportStatus | null> {
    return this.importsService.latest();
  }

  @Get(':id')
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<StatementImportStatus> {
    return this.importsService.get(id);
  }
}
