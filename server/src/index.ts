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
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// CORS middleware - more permissive for development
app.use(cors({
  origin: '*', // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Configure body-parser limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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

interface MongoError extends Error {
  reason?: unknown;
}

const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      dbName: 'blogit'
    });
    console.log('MongoDB Connected Successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    
    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      if ('reason' in error) {
        console.error('Error reason:', (error as MongoError).reason);
      }
      // Log the full error object for debugging
      console.error('Full error object:', JSON.stringify(error, null, 2));
    }
    
    // Exit process with failure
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