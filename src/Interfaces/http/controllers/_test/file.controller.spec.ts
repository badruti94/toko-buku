import { Test, TestingModule } from '@nestjs/testing';
import { FileController } from '../file.controller';
import { FileUseCase } from 'src/Aplications/use_case/file.usecase';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  BadRequestException,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
type Handler = (...args: never[]) => unknown;
const proto = FileController.prototype as unknown as Record<string, Handler>;

describe('FileController', () => {
  const mockFileUseCase = {
    uploadFile: jest.fn(),
    uploadFiles: jest.fn(),
  };

  let controller: FileController;
  let usecase: typeof mockFileUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileController],
      providers: [
        {
          provide: FileUseCase,
          useValue: mockFileUseCase,
        },
      ],
    }).compile();

    controller = module.get<FileController>(FileController);
    usecase = module.get(FileUseCase);
  });

  describe('POST /file/upload', () => {
    it('should upload single file', async () => {
      // Arrange
      const file = {
        originalname: 'screenshot.png',
        mimetype: 'image/png',
        size: 1024,
      } as unknown as Express.Multer.File;
      const fileUrl =
        'https://bucket.supabase.co/storage/v1/object/public/files/uploads/1789071187602-screenshot.png';
      const httpResponseOk: HttpOkDto<string> = {
        message: 'File berhasil diupload',
        data: fileUrl,
      };
      usecase.uploadFile.mockResolvedValue(fileUrl);

      // Action
      const result = await controller.uploadFile(file);

      // Assert
      expect(usecase.uploadFile).toHaveBeenCalledWith(file);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /file/upload-multiple', () => {
    it('should upload multiple files', async () => {
      // Arrange
      const files = [
        {
          originalname: 'screenshot.png',
          mimetype: 'image/png',
          size: 1024,
        },
        {
          originalname: 'frankenstein.epub',
          mimetype: 'application/epub+zip',
          size: 2048,
        },
      ] as unknown as Express.Multer.File[];
      const fileUrls = [
        'https://bucket.supabase.co/storage/v1/object/public/files/uploads/1789071187602-screenshot.png',
        'https://bucket.supabase.co/storage/v1/object/public/files/uploads/1789071187603-frankenstein.epub',
      ];
      const httpResponseOk: HttpOkDto<string[]> = {
        message: 'File - file berhasil diupload',
        data: fileUrls,
      };
      usecase.uploadFiles.mockResolvedValue(fileUrls);

      // Action
      const result = await controller.uploadFiles(files);

      // Assert
      expect(usecase.uploadFiles).toHaveBeenCalledWith(files);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const MAX_SIZE = 2 * 1024 * 1024;
  const allowedTypes = /(image\/.*|application\/epub\+zip)$/;

  const makeFile = (properties: Partial<Express.Multer.File>) =>
    ({
      originalname: 'berkas',
      mimetype: 'image/png',
      size: 1024,
      ...properties,
    }) as unknown as Express.Multer.File;

  describe('endpoint authorization', () => {
    it('should only allow admin to upload file', () => {
      // Assert
      const reflector = new Reflector();
      expect(reflector.get(Roles, proto.uploadFile)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.uploadFiles)).toEqual(['admin']);
      expect(
        (reflector.get<Handler[]>('__guards__', proto.uploadFiles) ?? []).map(
          (guard) => guard.name,
        ),
      ).toStrictEqual(['JwtAuthGuard', 'RolesGuard']);
    });
  });

  describe('penolakan berkas tidak valid', () => {
    it('should reject file bigger than 2 mb', async () => {
      // Arrange
      const pipe = new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: MAX_SIZE })],
      });

      // Action & Assert
      await expect(
        pipe.transform(makeFile({ size: MAX_SIZE + 1 })),
      ).rejects.toThrow(`expected size is less than ${MAX_SIZE}`);
      // Batas atas eksklusif: ukuran tepat 2 MB tetap ditolak.
      await expect(
        pipe.transform(makeFile({ size: MAX_SIZE })),
      ).rejects.toThrow(`expected size is less than ${MAX_SIZE}`);
      await expect(
        pipe.transform(makeFile({ size: MAX_SIZE - 1 })),
      ).resolves.toBeDefined();
    });

    it('should reject mimetype outside image and epub', async () => {
      // Arrange
      const pipe = new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType: allowedTypes,
            skipMagicNumbersValidation: true,
          }),
        ],
      });

      // Action & Assert
      await expect(
        pipe.transform(makeFile({ mimetype: 'application/pdf' })),
      ).rejects.toThrow(BadRequestException);
      await expect(
        pipe.transform(makeFile({ mimetype: 'image/png' })),
      ).resolves.toBeDefined();
      await expect(
        pipe.transform(makeFile({ mimetype: 'application/epub+zip' })),
      ).resolves.toBeDefined();
    });

    it('should reject file without buffer when magic number check is required', async () => {
      // Arrange
      const pipe = new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: allowedTypes })],
      });

      // Action & Assert
      await expect(pipe.transform(makeFile({}))).rejects.toThrow(
        'file buffer is not available',
      );
    });
  });

  describe('failure path (use case error propagated)', () => {
    it('should propagate error when single upload fails', async () => {
      // Arrange
      const file = makeFile({});
      usecase.uploadFile.mockRejectedValue(
        new BadRequestException('Gagal upload berkas'),
      );

      // Action & Assert
      await expect(controller.uploadFile(file)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should propagate error when multiple upload fails', async () => {
      // Arrange
      const files = [makeFile({}), makeFile({ originalname: 'kedua.png' })];
      usecase.uploadFiles.mockRejectedValue(
        new Error('storage tidak merespons'),
      );

      // Action & Assert
      await expect(controller.uploadFiles(files)).rejects.toThrow(
        'storage tidak merespons',
      );
    });
  });
});
