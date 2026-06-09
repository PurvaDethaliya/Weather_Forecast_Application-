import cache from 'memory-cache';
import config from '../config/env.js';
import * as mockService from './mockWeatherService.js';
import { ApiError } from '../middleware/errorHandler.js';

const CACHE_TIMES = {
  CURRENT: 10 * 60 * 1000,     // 10 minutes
  FORECAST: 10 * 60 * 1000,    // 10 minutes
  AIR_QUALITY: 30 * 60 * 1000, // 30 minutes
};

// OpenWeatherMap API URLs
const OWM_BASE_URL = 'https://api.openweathermap.org/data/2.5';

/**
 * Fetch current weather data from cache, OpenWeatherMap, or Mock service
 */
export const getCurrentWeather = async (queryParams) => {
  const { city, lat, lon } = queryParams;
  
  // Define a unique cache key
  let cacheKey;
  if (city) {
    cacheKey = `current_city_${city.trim().toLowerCase()}`;
  } else {
    // Round lat/lon to 2 decimals to group nearby requests
    const rLat = parseFloat(lat).toFixed(2);
    const rLon = parseFloat(lon).toFixed(2);
    cacheKey = `current_coords_${rLat}_${rLon}`;
  }

  // Check cache
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log(`⚡ [CACHE HIT] Current weather for key: ${cacheKey}`);
    return cachedData;
  }

  // If no API key, use Mock Service
  if (!config.openWeatherApiKey) {
    const mockData = mockService.generateCurrentWeather(city, lat, lon);
    // Add synthesized alerts based on mock conditions
    mockData.alerts = mockService.getMockWeatherAlerts(
      mockService.generateCurrentWeather(city, lat, lon).weather[0].main.toLowerCase() === 'thunderstorm' ? 'stormy' : 
      mockService.generateCurrentWeather(city, lat, lon).main.temp > 35 ? 'hot' : 
      mockService.generateCurrentWeather(city, lat, lon).main.temp < 0 ? 'cold' : 'none',
      mockData.name
    );
    cache.put(cacheKey, mockData, CACHE_TIMES.CURRENT);
    return mockData;
  }

  // Fetch from OpenWeatherMap API
  try {
    let url;
    if (city) {
      url = `${OWM_BASE_URL}/weather?q=${encodeURIComponent(city.trim())}&units=metric&appid=${config.openWeatherApiKey}`;
    } else {
      url = `${OWM_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${config.openWeatherApiKey}`;
    }

    console.log(`🌐 [API FETCH] Current weather: ${city || `${lat}, ${lon}`}`);
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new ApiError(404, `City '${city}' not found.`);
      }
      const errData = await response.json();
      throw new ApiError(response.status, errData.message || 'Error fetching current weather.');
    }

    const data = await response.json();
    data.isMock = false;

    // Synthesize weather alerts if conditions are severe
    data.alerts = [];
    const weatherMain = data.weather[0].main.toLowerCase();
    const temp = data.main.temp;
    
    if (weatherMain === 'thunderstorm' || data.wind.speed > 15) {
      data.alerts.push({
        sender_name: 'System Synthesized Alert',
        event: 'Severe Weather Warning',
        start: Math.floor(Date.now() / 1000),
        end: Math.floor(Date.now() / 1000) + 10800,
        description: `Severe conditions detected: ${data.weather[0].description} with winds at ${data.wind.speed} m/s in ${data.name}.`,
        tags: ['Wind', 'Storm']
      });
    } else if (temp > 38) {
      data.alerts.push({
        sender_name: 'System Synthesized Alert',
        event: 'Heat Advisory',
        start: Math.floor(Date.now() / 1000),
        end: Math.floor(Date.now() / 1000) + 28800,
        description: `Extreme temperatures of ${temp}°C detected in ${data.name}. Hydrate and stay indoors.`,
        tags: ['Heat']
      });
    } else if (temp < -5) {
      data.alerts.push({
        sender_name: 'System Synthesized Alert',
        event: 'Freeze Warning',
        start: Math.floor(Date.now() / 1000),
        end: Math.floor(Date.now() / 1000) + 14400,
        description: `Sub-freezing temperatures of ${temp}°C detected in ${data.name}. Avoid exposure.`,
        tags: ['Cold', 'Freeze']
      });
    }

    // Save to cache
    cache.put(cacheKey, data, CACHE_TIMES.CURRENT);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // Fallback to mock data on API downtime/network issues
    console.error('🔴 [API ERROR] Failed to fetch current weather. Falling back to Mock service.', error.message);
    const mockData = mockService.generateCurrentWeather(city, lat, lon);
    mockData.isFallback = true;
    return mockData;
  }
};

/**
 * Fetch 5-day weather forecast
 */
export const getForecast = async (queryParams) => {
  const { city, lat, lon } = queryParams;

  let cacheKey;
  if (city) {
    cacheKey = `forecast_city_${city.trim().toLowerCase()}`;
  } else {
    const rLat = parseFloat(lat).toFixed(2);
    const rLon = parseFloat(lon).toFixed(2);
    cacheKey = `forecast_coords_${rLat}_${rLon}`;
  }

  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log(`⚡ [CACHE HIT] Forecast for key: ${cacheKey}`);
    return cachedData;
  }

  if (!config.openWeatherApiKey) {
    const mockData = mockService.generateForecast(city, lat, lon);
    cache.put(cacheKey, mockData, CACHE_TIMES.FORECAST);
    return mockData;
  }

  try {
    let url;
    if (city) {
      url = `${OWM_BASE_URL}/forecast?q=${encodeURIComponent(city.trim())}&units=metric&appid=${config.openWeatherApiKey}`;
    } else {
      url = `${OWM_BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${config.openWeatherApiKey}`;
    }

    console.log(`🌐 [API FETCH] Forecast: ${city || `${lat}, ${lon}`}`);
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new ApiError(404, `City '${city}' not found.`);
      }
      const errData = await response.json();
      throw new ApiError(response.status, errData.message || 'Error fetching forecast.');
    }

    const data = await response.json();
    data.isMock = false;

    cache.put(cacheKey, data, CACHE_TIMES.FORECAST);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error('🔴 [API ERROR] Failed to fetch forecast. Falling back to Mock service.', error.message);
    const mockData = mockService.generateForecast(city, lat, lon);
    mockData.isFallback = true;
    return mockData;
  }
};

/**
 * Fetch air quality index and pollution info (coordinates only)
 */
export const getAirQuality = async (lat, lon) => {
  const rLat = parseFloat(lat).toFixed(2);
  const rLon = parseFloat(lon).toFixed(2);
  const cacheKey = `aqi_coords_${rLat}_${rLon}`;

  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log(`⚡ [CACHE HIT] Air quality for key: ${cacheKey}`);
    return cachedData;
  }

  if (!config.openWeatherApiKey) {
    const mockData = mockService.generateAirQuality(lat, lon);
    cache.put(cacheKey, mockData, CACHE_TIMES.AIR_QUALITY);
    return mockData;
  }

  try {
    const url = `${OWM_BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${config.openWeatherApiKey}`;
    console.log(`🌐 [API FETCH] Air Quality: ${lat}, ${lon}`);
    const response = await fetch(url);

    if (!response.ok) {
      const errData = await response.json();
      throw new ApiError(response.status, errData.message || 'Error fetching air quality.');
    }

    const data = await response.json();
    data.isMock = false;

    cache.put(cacheKey, data, CACHE_TIMES.AIR_QUALITY);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error('🔴 [API ERROR] Failed to fetch air quality. Falling back to Mock service.', error.message);
    const mockData = mockService.generateAirQuality(lat, lon);
    mockData.isFallback = true;
    return mockData;
  }
};
