import * as weatherService from '../services/weatherService.js';

/**
 * Get current weather condition
 */
export const getCurrentWeather = async (req, res, next) => {
  try {
    const { city, lat, lon } = req.query;
    const weatherData = await weatherService.getCurrentWeather({ city, lat, lon });
    
    res.status(200).json({
      success: true,
      data: weatherData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get 5-day / 3-hour weather forecast
 */
export const getForecast = async (req, res, next) => {
  try {
    const { city, lat, lon } = req.query;
    const forecastData = await weatherService.getForecast({ city, lat, lon });

    res.status(200).json({
      success: true,
      data: forecastData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Air Quality Index (AQI) data
 */
export const getAirQuality = async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    const aqiData = await weatherService.getAirQuality(lat, lon);

    res.status(200).json({
      success: true,
      data: aqiData,
    });
  } catch (error) {
    next(error);
  }
};
