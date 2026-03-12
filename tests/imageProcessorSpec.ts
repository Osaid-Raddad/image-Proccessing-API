import {
  validateImageParams,
  generateOutputFilename,
  fileExists,
  resizeImage,
  ImageProcessingOptions,
} from '../src/utils/imageProcessor';
import path from 'path';
import fs from 'fs/promises';

describe('Image Processing Utility Tests', () => {
  describe('validateImageParams', () => {
    it('should return valid for correct parameters', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 200,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid for missing filename', () => {
      const options: ImageProcessingOptions = {
        filename: '',
        width: 200,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Filename is required');
    });

    it('should return invalid for missing width', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 0,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
    });

    it('should return invalid for missing height', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 200,
        height: 0,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
    });

    it('should return invalid for negative width', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: -100,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('positive');
    });

    it('should return invalid for negative height', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 200,
        height: -100,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('positive');
    });

    it('should return invalid for NaN width', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: NaN,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('valid numbers');
    });

    it('should return invalid for dimensions exceeding maximum', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 6000,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('exceed');
    });

    it('should return invalid for non-jpg filename', () => {
      const options: ImageProcessingOptions = {
        filename: 'test.png',
        width: 200,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('JPG');
    });

    it('should return invalid for path traversal filename', () => {
      const options: ImageProcessingOptions = {
        filename: '../secret.jpg',
        width: 200,
        height: 200,
      };
      const result = validateImageParams(options);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid filename path');
    });
  });

  describe('generateOutputFilename', () => {
    it('should generate correct filename with dimensions', () => {
      const result = generateOutputFilename('test.jpg', 200, 300);
      expect(result).toBe('test_200x300.jpg');
    });

    it('should handle different file extensions', () => {
      const result = generateOutputFilename('image.png', 100, 150);
      expect(result).toBe('image_100x150.png');
    });

    it('should handle filenames with multiple dots', () => {
      const result = generateOutputFilename('my.test.image.jpg', 200, 200);
      expect(result).toBe('my.test.image_200x200.jpg');
    });
  });

  describe('fileExists', () => {
    it('should return true for existing file', async () => {
      // Create a temporary test file
      const testFilePath = path.join(process.cwd(), 'test-temp-file.txt');
      await fs.writeFile(testFilePath, 'test content');

      const exists = await fileExists(testFilePath);
      expect(exists).toBe(true);

      // Cleanup
      await fs.unlink(testFilePath);
    });

    it('should return false for non-existing file', async () => {
      const exists = await fileExists(
        path.join(process.cwd(), 'non-existing-file.txt')
      );
      expect(exists).toBe(false);
    });
  });

  describe('resizeImage', () => {
    it('should return error for non-existing image file', async () => {
      const options: ImageProcessingOptions = {
        filename: 'nonexistent.jpg',
        width: 200,
        height: 200,
      };
      const result = await resizeImage(options);
      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });

    it('should return error for invalid parameters', async () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: -100,
        height: 200,
      };
      const result = await resizeImage(options);
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should return error for zero dimensions', async () => {
      const options: ImageProcessingOptions = {
        filename: 'test.jpg',
        width: 0,
        height: 0,
      };
      const result = await resizeImage(options);
      expect(result.success).toBe(false);
      expect(result.error).toContain('positive');
    });
  });
});
