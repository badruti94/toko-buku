import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  FileResponseDto,
  FilesResponseDto,
} from 'src/Aplications/dto/file.dto';
import { FileUseCase } from 'src/Aplications/use_case/file.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';

@ApiTags('File')
@Controller('file')
export class FileController {
  constructor(private readonly fileUseCase: FileUseCase) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload gambar' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: FileResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @ApiBearerAuth('JWT-auth')
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
          new FileTypeValidator({
            fileType: /(image\/.*|application\/epub\+zip)$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const data = await this.fileUseCase.uploadFile(file);
    const responseOk: HttpOkDto<string> = {
      message: 'File berhasil diupload',
      data,
    };
    return responseOk;
  }

  @Post('upload-multiple')
  @ApiOperation({ summary: 'Upload gambar - gambar' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @ApiCreatedResponse({ type: FilesResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @ApiBearerAuth('JWT-auth')
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FilesInterceptor('files'))
  async uploadFiles(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
          new FileTypeValidator({
            fileType: /(image\/.*|application\/epub\+zip)$/,
          }),
        ],
      }),
    )
    files: Express.Multer.File[],
  ) {
    const data = await this.fileUseCase.uploadFiles(files);
    const responseOk: HttpOkDto<string[]> = {
      message: 'File - file berhasil diupload',
      data,
    };
    return responseOk;
  }
}
