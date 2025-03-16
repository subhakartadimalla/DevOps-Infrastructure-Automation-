import { Request, Response, NextFunction } from 'express';

// Simple request counter
let requestCount = 0;
const requestCountByRoute: Record<string, number> = {};
const requestDurations: Record<string, number[]> = {};

// Middleware to track HTTP request metrics
export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const route = req.path;
  
  // Increment global request counter
  requestCount++;
  
  // Increment route-specific counter
  requestCountByRoute[route] = (requestCountByRoute[route] || 0) + 1;
  
  // Record response metrics when the response is finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    // Store duration for the route
    if (!requestDurations[route]) {
      requestDurations[route] = [];
    }
    requestDurations[route].push(duration);
    
    // Keep only the last 100 durations to avoid memory issues
    if (requestDurations[route].length > 100) {
      requestDurations[route].shift();
    }
  });
  
  next();
};

// Endpoint to expose metrics
export const metricsEndpoint = async (_req: Request, res: Response) => {
  try {
    // Calculate average durations
    const avgDurations: Record<string, number> = {};
    for (const [route, durations] of Object.entries(requestDurations)) {
      if (durations.length > 0) {
        const sum = durations.reduce((a, b) => a + b, 0);
        avgDurations[route] = sum / durations.length;
      }
    }
    
    // Format metrics in a simple text format
    const metrics = {
      total_requests: requestCount,
      requests_by_route: requestCountByRoute,
      average_duration_ms: avgDurations
    };
    
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate metrics' });
  }
}; 