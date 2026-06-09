import React from 'react';
import { Calendar } from 'lucide-react';
import { formatTemp, formatShortDay } from '../utils/weatherHelpers';
import { getWeatherIcon } from './CurrentWeather';

export const Forecast = ({ forecast, isCelsius }) => {
  if (!forecast || !forecast.list) return null;

  // Process forecast list to extract 5 days of summaries
  // OWM forecast list is 40 items (3-hour steps for 5 days)
  const getDailyForecasts = () => {
    const dailyMap = {};

    forecast.list.forEach((item) => {
      // Extract date string (YYYY-MM-DD)
      const dateStr = item.dt_txt.split(' ')[0];
      
      // If we don't have this date in the map, initialize it
      if (!dailyMap[dateStr]) {
        dailyMap[dateStr] = {
          date: dateStr,
          epoch: item.dt,
          temps: [],
          weatherStates: [],
          noonItem: null
        };
      }

      // Add temperature to list
      dailyMap[dateStr].temps.push(item.main.temp);
      
      // Add weather state
      dailyMap[dateStr].weatherStates.push({
        id: item.weather[0].id,
        main: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon
      });

      // Capture the item closest to midday (12:00:00 or 15:00:00) to represent the day's icon/description
      const hour = item.dt_txt.split(' ')[1];
      if (hour.startsWith('12:') || hour.startsWith('15:') || !dailyMap[dateStr].noonItem) {
        dailyMap[dateStr].noonItem = item;
      }
    });

    // Convert map to array and take 5 days (excluding today if today is almost finished, but usually 5 days starting tomorrow or today)
    const sortedDays = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

    // Map each day to a summarized representation
    return sortedDays.slice(0, 5).map((day) => {
      const maxTemp = Math.max(...day.temps);
      const minTemp = Math.min(...day.temps);
      
      // Use midday item as representative, or the first item if midday wasn't found
      const representative = day.noonItem || forecast.list.find((x) => x.dt_txt.startsWith(day.date));
      const weatherState = representative ? representative.weather[0] : day.weatherStates[0];

      return {
        date: day.date,
        epoch: day.epoch,
        maxTemp,
        minTemp,
        id: weatherState.id,
        icon: weatherState.icon,
        description: weatherState.description
      };
    });
  };

  const dailyForecasts = getDailyForecasts();

  return (
    <div className="glass-panel forecast-container fade-in">
      <h3>
        <Calendar size={20} style={{ color: 'var(--color-primary)' }} />
        5-Day Forecast
      </h3>
      <div className="forecast-list">
        {dailyForecasts.map((day) => (
          <div key={day.date} className="glass-panel forecast-card">
            <span className="forecast-day">{formatShortDay(day.epoch)}</span>
            <div className="forecast-icon-wrapper">
              {getWeatherIcon(day.icon, 48, "forecast-icon")}
            </div>
            <div className="forecast-temp-range">
              <span className="forecast-temp-max">{formatTemp(day.maxTemp, isCelsius)}</span>
              <span className="forecast-temp-min">{formatTemp(day.minTemp, isCelsius)}</span>
            </div>
            <span className="forecast-desc">{day.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Forecast;
