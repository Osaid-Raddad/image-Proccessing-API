import { Router, Request, Response } from 'express';
import { resizeImage } from '../utils/imageProcessor';

const imagesRouter = Router();


imagesRouter.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    // Extract query parameters
    const { filename, width, height } = req.query;

    // Validate required parameters
    if (!filename) {
      res.status(400).json({
        error: 'Missing required parameter: filename',
        usage: '/api/images?filename=image.jpg&width=200&height=200',
      });
      return;
    }

    if (!width || !height) {
      res.status(400).json({
        error: 'Missing required parameters: width and height',
        usage: '/api/images?filename=image.jpg&width=200&height=200',
      });
      return;
    }

    if (Array.isArray(filename) || Array.isArray(width) || Array.isArray(height)) {
      res.status(400).json({
        error: 'filename, width, and height must be single values',
      });
      return;
    }

    const widthStr = String(width).trim();
    const heightStr = String(height).trim();

    // Reject values like 500f, 1.5, or abc before converting.
    const integerPattern = /^\d+$/;
    if (!integerPattern.test(widthStr) || !integerPattern.test(heightStr)) {
      res.status(400).json({
        error: 'Width and height must be valid numbers',
      });
      return;
    }

    // Convert width and height to numbers after strict validation
    const widthNum = Number(widthStr);
    const heightNum = Number(heightStr);

    // Process the image
    const result = await resizeImage({
      filename: filename as string,
      width: widthNum,
      height: heightNum,
    });

    // Handle result
    if (!result.success) {
      const statusCode = result.error?.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        error: result.error,
      });
      return;
    }

    // Send the resized image
    if (result.outputPath) {
      res.sendFile(result.outputPath);
    } else {
      res.status(500).json({
        error: 'Failed to generate image path',
      });
    }
  } catch (error) {
    console.error('Error processing image request:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

export default imagesRouter;
