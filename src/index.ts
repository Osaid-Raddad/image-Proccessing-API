import express, { Application, Request, Response } from 'express';
import imagesRouter from './routes/images';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (_req: Request, res: Response): void => {
  res.json({
    message: 'Image Processing API',
    endpoints: {
      images: '/api/images?filename=<image.jpg>&width=<number>&height=<number>',
    },
    example: '/api/images?filename=fjord.jpg&width=200&height=200',
  });
});

app.use('/api/images', imagesRouter);

// 404 handler
app.use((_req: Request, res: Response): void => {
  res.status(404).json({
    error: 'Endpoint not found',
    availableEndpoints: ['/api/images'],
  });
});

// Start server
const server = app.listen(PORT, (): void => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export { app, server };
