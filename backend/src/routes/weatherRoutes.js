import { Router } from 'express';
import * as weatherController from '../controllers/weatherController.js';
import { validateWeatherQuery, validateCoordinates } from '../middleware/validation.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Apply rate limiting to all weather endpoints
router.use(apiLimiter);

// Weather endpoints
router.get('/current', validateWeatherQuery, weatherController.getCurrentWeather);
router.get('/forecast', validateWeatherQuery, weatherController.getForecast);
router.get('/air-quality', validateCoordinates, weatherController.getAirQuality);

export default router;
