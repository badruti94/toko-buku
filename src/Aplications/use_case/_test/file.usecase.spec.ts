import { Test, TestingModule } from '@nestjs/testing';
import { FileUseCase } from '../file.usecase';
import { FileUpload } from 'src/Aplications/service/file-upload';
import { BadRequestException } from '@nestjs/common';

describe('FileUseCase', () => {
  const mockFileUpload = {
    uploadFile: jest.fn(),
    uploadFiles: jest.fn(),
  };

  let usecase: FileUseCase;
  let fileUpload: typeof mockFileUpload;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileUseCase,
        {
          provide: FileUpload,
          useValue: mockFileUpload,
        },
      ],
    }).compile();

    usecase = module.get<FileUseCase>(FileUseCase);
    fileUpload = module.get(FileUpload);
  });

  describe('uploadFile', () => {
    it('should upload single file', async () => {
      // Arrange
      const file = {
        originalname: 'frankenstein.epub',
        mimetype: 'application/epub+zip',
        size: 1024,
      } as unknown as Express.Multer.File;
      fileUpload.uploadFile.mockResolvedValue(
        'https://file.gg/uploads/frankenstein.epub',
      );

      // Action
      const result = await usecase.uploadFile(file);

      // Assert
      expect(fileUpload.uploadFile).toHaveBeenCalledWith(file);
      expect(result).toEqual('https://file.gg/uploads/frankenstein.epub');
    });
  });

  describe('uploadFiles', () => {
    it('should upload multiple files', async () => {
      // Arrange
      const files = [
        {
          originalname: 'frankenstein.epub',
          mimetype: 'application/epub+zip',
          size: 1024,
        },
        {
          originalname: 'screenshot.png',
          mimetype: 'image/png',
          size: 2048,
        },
      ] as unknown as Express.Multer.File[];
      fileUpload.uploadFiles.mockResolvedValue([
        'https://file.gg/uploads/frankenstein.epub',
        'https://file.gg/uploads/screenshot.png',
      ]);

      // Action
      const result = await usecase.uploadFiles(files);

      // Assert
      expect(fileUpload.uploadFiles).toHaveBeenCalledWith(files);
      expect(result).toStrictEqual([
        'https://file.gg/uploads/frankenstein.epub',
        'https://file.gg/uploads/screenshot.png',
      ]);
    });
  });

  describe('uploadFile (failed)', () => {
    it('should propagate error when storage rejects the file', async () => {
      // Arrange
      const file = {
        originalname: 'gambar.bmp',
        mimetype: 'image/bmp',
        size: 1024,
      } as unknown as Express.Multer.File;
      fileUpload.uploadFile.mockRejectedValue(
        new BadRequestException('Tipe file tidak didukung'),
      );

      // Action & Assert
      await expect(usecase.uploadFile(file)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('uploadFiles', () => {
    it('should return empty list when no file is sent', async () => {
      // Arrange
      fileUpload.uploadFiles.mockResolvedValue([]);

      // Action
      const result = await usecase.uploadFiles([]);

      // Assert
      expect(fileUpload.uploadFiles).toHaveBeenCalledWith([]);
      expect(result).toStrictEqual([]);
    });

    it('should propagate error when one of the files is rejected', async () => {
      // Arrange
      const files = [
        {
          originalname: 'gambar.bmp',
          mimetype: 'image/bmp',
          size: 1024,
        },
      ] as unknown as Express.Multer.File[];
      fileUpload.uploadFiles.mockRejectedValue(
        new BadRequestException('Tipe file tidak didukung'),
      );

      // Action & Assert
      await expect(usecase.uploadFiles(files)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
