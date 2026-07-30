import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import env from './config/env.js';
import routes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import { startLowStockCheck } from './jobs/lowStockCheck.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  await connectDB();

  // Start cron jobs
  startLowStockCheck();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT}`);
    console.log(`📡 API: http://localhost:${env.PORT}/api`);
  });
};

startServer().catch(console.error);

export default app;
