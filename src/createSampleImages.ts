// Script to create sample images for testing
import sharp from 'sharp';
import path from 'path';

async function createSampleImages() {
  const fullDir = path.join(process.cwd(), 'assets', 'full');

  // Create a sample image called fjord.jpg (red)
  await sharp({
    create: {
      width: 1920,
      height: 1280,
      channels: 3,
      background: { r: 100, g: 150, b: 200 },
    },
  })
    .jpeg()
    .toFile(path.join(fullDir, 'fjord.jpg'));

  console.log('Created fjord.jpg');

  // Create another sample image called palmtunnel.jpg (blue)
  await sharp({
    create: {
      width: 1920,
      height: 1280,
      channels: 3,
      background: { r: 80, g: 180, b: 100 },
    },
  })
    .jpeg()
    .toFile(path.join(fullDir, 'palmtunnel.jpg'));

  console.log('Created palmtunnel.jpg');

  // Create another sample image called encenadaport.jpg (green)
  await sharp({
    create: {
      width: 1920,
      height: 1280,
      channels: 3,
      background: { r: 200, g: 100, b: 150 },
    },
  })
    .jpeg()
    .toFile(path.join(fullDir, 'encenadaport.jpg'));

  console.log('Created encenadaport.jpg');

  console.log('\nSample images created successfully!');
  console.log('You can now test the API at:');
  console.log(
    'http://localhost:3000/api/images?filename=fjord.jpg&width=400&height=300'
  );
}

createSampleImages().catch(console.error);
