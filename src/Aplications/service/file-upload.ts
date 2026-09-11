export abstract class FileUpload {
  abstract uploadFile(file: Express.Multer.File): Promise<string>;
  abstract uploadFiles(files: Express.Multer.File[]): Promise<string[]>;
}
