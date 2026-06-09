import { useState, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/weather';

export const useWeather = () => {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeatherByCoords = useCallback(async (lat, lon) => {
    setLoading(true);
    setError(null);
    try {
      // Fetch current, forecast, and AQI in parallel
      const [currentRes, forecastRes, aqiRes] = await Promise.all([
        fetch(`${API_BASE_URL}/current?lat=${lat}&lon=${lon}`),
        fetch(`${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}`),
        fetch(`${API_BASE_URL}/air-quality?lat=${lat}&lon=${lon}`)
      ]);

      const currentJson = await currentRes.json();
      const forecastJson = await forecastRes.json();
      const aqiJson = await aqiRes.json();

      if (!currentRes.ok) throw new Error(currentJson.message || 'Failed to fetch current weather.');
      if (!forecastRes.ok) throw new Error(forecastJson.message || 'Failed to fetch forecast.');
      if (!aqiRes.ok) throw new Error(aqiJson.message || 'Failed to fetch air quality.');

      setCurrentWeather(currentJson.data);
      setForecast(forecastJson.data);
      setAirQuality(aqiJson.data);
    } catch (err) {
      console.error('[Weather Hook Error]', err);
      setError(err.message || 'An unexpected error occurred while fetching weather data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWeatherByCity = useCallback(async (city) => {
    if (!city || city.trim() === '') return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch current weather to get coordinates and basic weather info
      const currentRes = await fetch(`${API_BASE_URL}/current?city=${encodeURIComponent(city.trim())}`);
      const currentJson = await currentRes.json();

      if (!currentRes.ok) {
        throw new Error(currentJson.message || `Could not find weather for "${city}".`);
      }

      const weatherData = currentJson.data;
      const { lat, lon } = weatherData.coord;

      // 2. Fetch forecast and AQI in parallel using resolved coordinates
      const [forecastRes, aqiRes] = await Promise.all([
        fetch(`${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}`),
        fetch(`${API_BASE_URL}/air-quality?lat=${lat}&lon=${lon}`)
      ]);

      const forecastJson = await forecastRes.json();
      const aqiJson = await aqiRes.json();

      if (!forecastRes.ok) throw new Error(forecastJson.message || 'Failed to fetch weather forecast.');
      if (!aqiRes.ok) throw new Error(aqiJson.message || 'Failed to fetch air quality.');

      setCurrentWeather(weatherData);
      setForecast(forecastJson.data);
      setAirQuality(aqiJson.data);
      
      return weatherData; // return for recent searches list update
    } catch (err) {
      console.error('[Weather Hook Error]', err);
      setError(err.message || 'An unexpected error occurred while fetching weather data.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    currentWeather,
    forecast,
    airQuality,
    loading,
    error,
    fetchWeatherByCity,
    fetchWeatherByCoords,
    clearError
  };
};
