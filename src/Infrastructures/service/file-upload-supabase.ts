import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileUpload } from 'src/Aplications/service/file-upload';
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'crypto';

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

    const fileName = this.safeFileName(file.originalname);

    this.verifyFileContent(file.buffer, fileName.split('.').pop() ?? '');
    const { data, error } = await supabase.storage
      .from(this.bucketName)
      .upload(`uploads/${fileName}`, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) {
      const message =
        typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : 'penyimpanan menolak berkas';
      throw new BadRequestException(`Gagal mengunggah file: ${message}`);
    }
    if (!data?.path)
      throw new BadRequestException(
        'Gagal mengunggah file: berkas tidak tersimpan',
      );

    const { data: dataUrl } = supabase.storage
      .from(this.bucketName)
      .getPublicUrl(data.path);

    if (!dataUrl?.publicUrl)
      throw new BadRequestException('Gagal mengambil tautan berkas');

    return dataUrl.publicUrl;
  }

  private safeFileName(realName: string): string {
    const extension = (realName.split('.').pop() ?? '').toLowerCase();
    const allowedExtension = [
      'jpg',
      'jpeg',
      'png',
      'webp',
      'gif',
      'pdf',
      'epub',
    ];
    if (!allowedExtension.includes(extension))
      throw new BadRequestException('Ekstensi file tidak didukung');

    const basic =
      realName
        .replace(/\.[^.]*$/, '')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(0, 80) || 'berkas';
    const flag = randomBytes(4).toString('hex');

    return `${Date.now()}-${flag}-${basic}.${extension}`;
  }

  private verifyFileContent(buffer: Buffer, extension: string): void {
    if (!buffer || buffer.length < 4)
      throw new BadRequestException('Isi file kosong atau tidak terbaca');

    const start = buffer.subarray(0, 8);
    const equal = (bytes: number[]) =>
      bytes.every((value, i) => buffer[i] === value);
    const ascii = (from: number, to: number) =>
      buffer.subarray(from, to).toString('ascii');

    const tester: Record<string, () => boolean> = {
      jpg: () => equal([0xff, 0xd8, 0xff]),
      jpeg: () => equal([0xff, 0xd8, 0xff]),
      png: () => equal([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      gif: () => ascii(0, 3) === 'GIF',
      webp: () => ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP',
      pdf: () => ascii(0, 4) === '%PDF',
      epub: () => equal([0x50, 0x4b, 0x03, 0x04]),
    };

    const test = tester[extension];
    if (!test || !test())
      throw new BadRequestException(
        'Isi file tidak sesuai dengan jenis berkasnya',
      );

    void start;
  }

  async uploadFiles(files: Express.Multer.File[]): Promise<string[]> {
    if (!files || files.length === 0)
      throw new BadRequestException('Tidak ada file yang diunggah');

    const uploadPromises = files.map((file) => this.uploadFile(file));
    return await Promise.all(uploadPromises);
  }
}
