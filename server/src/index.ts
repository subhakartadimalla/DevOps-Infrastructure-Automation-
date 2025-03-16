import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import postRoutes from './routes/postRoutes';
import userRoutes from './routes/userRoutes';
// Temporarily comment out problematic imports
// import { metricsMiddleware, metricsEndpoint } from './middleware/metrics';
// import logger from './utils/logger';
import fs from 'fs';
import path from 'path';
// Type definitions are included via tsconfig.json

// Ensure logs directory exists
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// CORS middleware - more permissive for development
app.use(cors({
  origin: '*', // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());

// Temporarily disable metrics middleware
// app.use(metricsMiddleware);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

// Temporarily disable metrics endpoint
// app.get('/api/metrics', metricsEndpoint);

// Base route
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Blogit API is running...',
    environment: NODE_ENV,
    version: '1.0.0'
  });
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blogit';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Exit process with failure if we can't connect to the database
    process.exit(1);
  }
};

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(`${err.name}: ${err.message}`);
  res.status(500).json({ message: 'Server Error' });
});

// Connect to the database before starting the server
connectDB().then(() => {
  // Start server
  app.listen(PORT, () => {
    console.log(`Server is running in ${NODE_ENV} mode on port ${PORT}`);
  });
}); 