import { ApiProperty } from '@nestjs/swagger';

export class FileResponseDto {
  @ApiProperty({ example: 'File berhasil diupload' })
  message: string;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789071187602-Screenshot%20from%202026-09-02%2001-01-58.png',
  })
  data: string;
}

export class FilesResponseDto {
  @ApiProperty({ example: 'File - file berhasil diupload' })
  message: string;

  @ApiProperty({
    example: [
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789071187602-Screenshot%20from%202026-09-02%2001-01-58.png',
    ],
  })
  data: string[];
}
