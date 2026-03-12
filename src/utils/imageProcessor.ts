import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';


//Interface for image processing options

export interface ImageProcessingOptions {
  filename: string;
  width: number;
  height: number;
}


//Interface for image processing result
 
export interface ImageProcessingResult {
  success: boolean;
  outputPath?: string;
  error?: string;
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function validateImageParams(options: ImageProcessingOptions): {
  isValid: boolean;
  error?: string;
} {
  const { filename, width, height } = options;

  if (!filename) {
    return { isValid: false, error: 'Filename is required' };
  }

  if (!/\.jpe?g$/i.test(filename)) {
    return { isValid: false, error: 'Filename must be a JPG image' };
  }

  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return { isValid: false, error: 'Invalid filename path' };
  }

  if (isNaN(width) || isNaN(height)) {
    return { isValid: false, error: 'Width and height must be valid numbers' };
  }

  if (
    width === undefined ||
    width === null ||
    height === undefined ||
    height === null
  ) {
    return { isValid: false, error: 'Width and height are required' };
  }

  if (width <= 0 || height <= 0) {
    return {
      isValid: false,
      error: 'Width and height must be positive numbers',
    };
  }

  if (width > 5000 || height > 5000) {
    return {
      isValid: false,
      error: 'Width and height must not exceed 5000 pixels',
    };
  }

  return { isValid: true };
}


export function generateOutputFilename(
  filename: string,
  width: number,
  height: number
): string {
  const ext = path.extname(filename);
  const name = path.basename(filename, ext);
  return `${name}_${width}x${height}${ext}`;
}


export async function resizeImage(
  options: ImageProcessingOptions
): Promise<ImageProcessingResult> {
  const { filename, width, height } = options;

  // Validate parameters
  const validation = validateImageParams(options);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  // Define paths
  const inputPath = path.join(process.cwd(), 'assets', 'full', filename);
  const outputFilename = generateOutputFilename(filename, width, height);
  const outputPath = path.join(
    process.cwd(),
    'assets',
    'thumb',
    outputFilename
  );
  const outputDir = path.dirname(outputPath);

  try {
    // Check if input file exists
    const inputExists = await fileExists(inputPath);
    if (!inputExists) {
      return {
        success: false,
        error: `Image file '${filename}' not found`,
      };
    }

    // Check if resized image already exists (caching)
    const outputExists = await fileExists(outputPath);
    if (outputExists) {
      return { success: true, outputPath };
    }

    // Ensure cache directory exists for environments where assets/thumb is missing.
    await fs.mkdir(outputDir, { recursive: true });

    // Resize the image
    await sharp(inputPath)
      .resize(width, height, {
        fit: 'cover',
        position: 'center',
      })
      .toFile(outputPath);

    return { success: true, outputPath };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';
    return {
      success: false,
      error: `Failed to process image: ${errorMessage}`,
    };
  }
}

export async function getCachedImage(
  filename: string,
  width: number,
  height: number
): Promise<string | null> {
  const outputFilename = generateOutputFilename(filename, width, height);
  const cachedPath = path.join(
    process.cwd(),
    'assets',
    'thumb',
    outputFilename
  );

  const exists = await fileExists(cachedPath);
  return exists ? cachedPath : null;
}
