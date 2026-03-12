import request from 'supertest';
import { app, server } from '../src/index';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

describe('API Endpoint Tests', () => {
  // Create a test image before running tests
  beforeAll(async () => {
    const testImagePath = path.join(
      process.cwd(),
      'assets',
      'full',
      'test.jpg'
    );
    
    // Create a simple test image using sharp
    await sharp({
      create: {
        width: 500,
        height: 500,
        channels: 3,
        background: { r: 255, g: 0, b: 0 },
      },
    })
      .jpeg()
      .toFile(testImagePath);
  });

  // Clean up after tests
  afterAll(async () => {
    // Close the server
    server.close();
    
    // Clean up test files
    try {
      const testImagePath = path.join(
        process.cwd(),
        'assets',
        'full',
        'test.jpg'
      );
      await fs.unlink(testImagePath);
    } catch (error) {
      // Ignore errors if file doesn't exist
    }

    // Clean up cached images
    try {
      const thumbDir = path.join(process.cwd(), 'assets', 'thumb');
      const files = await fs.readdir(thumbDir);
      for (const file of files) {
        if (file !== '.gitkeep') {
          await fs.unlink(path.join(thumbDir, file));
        }
      }
    } catch (error) {
      // Ignore errors
    }
  });

  describe('GET /', () => {
    it('should return 200 and API information', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.body.message).toBeDefined();
      expect(response.body.endpoints).toBeDefined();
    });
  });

  describe('GET /api/images', () => {
    it('should return 400 when filename is missing', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ width: 200, height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('filename');
    });

    it('should return 400 when width is missing', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('width');
    });

    it('should return 400 when height is missing', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('height');
    });

    it('should return 404 for non-existing image', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'nonexistent.jpg', width: 200, height: 200 });
      expect(response.status).toBe(404);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid width', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: -100, height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid height', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 200, height: -100 });
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for zero dimensions', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 0, height: 0 });
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 200 and image for valid parameters', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 200, height: 200 });
      expect(response.status).toBe(200);
      expect(response.type).toContain('image');
    });

    it('should serve cached image on second request', async () => {
      // First request - creates the cached image
      const response1 = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 150, height: 150 });
      expect(response1.status).toBe(200);

      // Second request - should serve from cache
      const response2 = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 150, height: 150 });
      expect(response2.status).toBe(200);
      expect(response2.type).toContain('image');

      // Verify cached file exists
      const cachedPath = path.join(
        process.cwd(),
        'assets',
        'thumb',
        'test_150x150.jpg'
      );
      const exists = await fs
        .access(cachedPath)
        .then(() => true)
        .catch(() => false);
      expect(exists).toBe(true);
    });

    it('should return 400 for non-numeric width', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 'abc', height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('valid numbers');
    });

    it('should return 400 for malformed numeric width', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: '500f', height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('valid numbers');
    });

    it('should return 400 for non-jpg filename', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.png', width: 200, height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('JPG');
    });

    it('should return 400 for dimensions exceeding limit', async () => {
      const response = await request(app)
        .get('/api/images')
        .query({ filename: 'test.jpg', width: 6000, height: 200 });
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /nonexistent-endpoint', () => {
    it('should return 404 for unknown endpoints', async () => {
      const response = await request(app).get('/nonexistent-endpoint');
      expect(response.status).toBe(404);
      expect(response.body.error).toBeDefined();
    });
  });
});
