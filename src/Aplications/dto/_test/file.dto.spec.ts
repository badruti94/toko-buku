import { FileResponseDto, FilesResponseDto } from '../file.dto';

describe('File DTO', () => {
  describe('FileResponseDto', () => {
    it('should create FileResponseDto object correctly', () => {
      // Arrange
      const payload: FileResponseDto = {
        message: 'File berhasil diupload',
        data: 'https://file.gg/uploads/1789071187602-screenshot.png',
      };

      // Action
      const fileResponseDto = new FileResponseDto();
      Object.assign(fileResponseDto, payload);

      // Assert
      expect(fileResponseDto.message).toEqual(payload.message);
      expect(fileResponseDto.data).toEqual(payload.data);
    });
  });

  describe('FilesResponseDto', () => {
    it('should create FilesResponseDto object correctly', () => {
      // Arrange
      const payload: FilesResponseDto = {
        message: 'File - file berhasil diupload',
        data: [
          'https://file.gg/uploads/1789071187602-screenshot.png',
          'https://file.gg/uploads/1789071187603-frankenstein.epub',
        ],
      };

      // Action
      const filesResponseDto = new FilesResponseDto();
      Object.assign(filesResponseDto, payload);

      // Assert
      expect(filesResponseDto.message).toEqual(payload.message);
      expect(filesResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should leave every declared field undefined on fresh instance', () => {
      // Action
      const single = new FileResponseDto();
      const many = new FilesResponseDto();

      // Assert
      expect(Object.keys(single)).toStrictEqual(['message', 'data']);
      expect(single.data).toBeUndefined();
      expect(many.data).toBeUndefined();
    });

    it('should keep empty array and empty url', () => {
      // Arrange
      const single = new FileResponseDto();
      const many = new FilesResponseDto();

      // Action
      single.message = 'File berhasil diupload';
      single.data = '';
      many.message = 'File - file berhasil diupload';
      many.data = [];

      // Assert
      expect(single.data).toEqual('');
      expect(many.data).toHaveLength(0);
      expect(Array.isArray(many.data)).toBe(true);
    });
  });
});
