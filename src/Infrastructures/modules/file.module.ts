import { Module } from '@nestjs/common';
import { FileUpload } from 'src/Aplications/service/file-upload';
import { FileController } from 'src/Interfaces/http/controllers/file.controller';
import { FileUseCase } from 'src/Aplications/use_case/file.usecase';
import { FileUploadSupabase } from '../service/file-upload-supabase';

@Module({
  controllers: [FileController],
  providers: [
    {
      provide: FileUpload,
      useClass: FileUploadSupabase,
    },
    FileUseCase,
  ],
})
export class FileModule {}
