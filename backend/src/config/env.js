import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || null,
};

// Log a warning if the API key is not configured
if (!config.openWeatherApiKey) {
  console.warn('⚠️  [WARN] OPENWEATHER_API_KEY is not defined. The backend will use Mock Weather Service instead.');
} else {
  console.log('✅ [INFO] OPENWEATHER_API_KEY detected. Real weather data will be retrieved from OpenWeatherMap.');
}

export default config;
