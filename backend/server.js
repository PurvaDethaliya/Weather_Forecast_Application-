import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './src/config/env.js';
import weatherRoutes from './src/routes/weatherRoutes.js';
import { errorHandler } from './src/middleware/errorHandler.js';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: config.clientUrl,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Body Parsing Middleware
app.use(express.json());

// Log incoming requests in dev mode
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`[REQUEST] ${new Date().toISOString()} - ${req.ip} - ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'UP',
    timestamp: new Date().toISOString(),
    mode: config.openWeatherApiKey ? 'API' : 'MOCK_FALLBACK'
  });
});

// Routes Middleware
app.use('/api/weather', weatherRoutes);

// Catch-all 404 Route
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    status: 404,
    message: `Resource not found: ${req.originalUrl}`
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start server
app.listen(config.port, () => {
  console.log(`==================================================`);
  console.log(`🚀 Weather Forecast Backend running in ${config.nodeEnv} mode`);
  console.log(`📡 Listening at http://localhost:${config.port}`);
  console.log(`💻 CORS allowed origin: ${config.clientUrl}`);
  console.log(`==================================================`);
});
