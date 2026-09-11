import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileUpload } from 'src/Aplications/service/file-upload';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class FileUploadSupabase extends FileUpload {
  private projectUrl: string;
  private serviceRoleKey: string;
  private bucketName: string;

  constructor(private readonly configService: ConfigService) {
    super();

    this.projectUrl = this.configService.get<string>(
      'SUPABASE_PROJECT_URL',
    ) as string;
    this.serviceRoleKey = this.configService.get<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    ) as string;
    this.bucketName = this.configService.get<string>(
      'SUPABASE_BUCKET_NAME',
    ) as string;
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file) throw new BadRequestException('File tidak ditemukan');

    const supabase = createClient(this.projectUrl, this.serviceRoleKey);

    const fileName = `${Date.now()}-${file.originalname}`;
    const { data, error } = await supabase.storage
      .from(this.bucketName)
      .upload(`uploads/${fileName}`, file.buffer);

    if (error) {
      if (error instanceof Error) throw error;
    }

    const dataPath = data?.path as string;
    const { data: dataUrl } = supabase.storage
      .from(this.bucketName)
      .getPublicUrl(dataPath);

    return dataUrl.publicUrl;
  }

  async uploadFiles(files: Express.Multer.File[]): Promise<string[]> {
    if (!files || files.length === 0)
      throw new BadRequestException('Tidak ada file yang diunggah');

    const uploadPromises = files.map((file) => this.uploadFile(file));
    return await Promise.all(uploadPromises);
  }
}
