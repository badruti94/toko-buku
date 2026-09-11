import { Injectable } from '@nestjs/common';
import { FileUpload } from '../service/file-upload';

@Injectable()
export class FileUseCase {
  constructor(private readonly fileUpload: FileUpload) {}

  async uploadFile(file: Express.Multer.File) {
    return await this.fileUpload.uploadFile(file);
  }

  async uploadFiles(files: Express.Multer.File[]) {
    return await this.fileUpload.uploadFiles(files);
  }
}
