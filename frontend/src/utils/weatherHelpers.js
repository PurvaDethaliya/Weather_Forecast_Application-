/**
 * Convert Celsius to Fahrenheit
 */
export const cToF = (celsius) => {
  if (celsius === undefined || celsius === null) return '';
  return Math.round((celsius * 9) / 5 + 32);
};

/**
 * Format temperature with unit symbol
 */
export const formatTemp = (temp, isCelsius) => {
  if (temp === undefined || temp === null) return '--°';
  const val = isCelsius ? Math.round(temp) : cToF(temp);
  return `${val}°${isCelsius ? 'C' : 'F'}`;
};

/**
 * Format wind speed (converts m/s to km/h or mph depending on preference, defaults to km/h)
 */
export const formatWind = (mps, isCelsius) => {
  if (mps === undefined || mps === null) return '--';
  if (isCelsius) {
    // Convert m/s to km/h
    return `${Math.round(mps * 3.6)} km/h`;
  } else {
    // Convert m/s to mph
    return `${Math.round(mps * 2.237)} mph`;
  }
};

/**
 * Format Unix timestamp to local time string (e.g. 06:12 AM)
 */
export const formatTime = (epochSeconds, timezoneOffset = 0) => {
  if (!epochSeconds) return '--:--';
  // OpenWeatherMap timezone is in seconds. Let's adjust date to match the target city timezone
  const date = new Date((epochSeconds + timezoneOffset) * 1000);
  const utcHours = date.getUTCHours();
  const utcMinutes = date.getUTCMinutes();
  
  const ampm = utcHours >= 12 ? 'PM' : 'AM';
  const hours12 = utcHours % 12 || 12;
  const minutesStr = utcMinutes < 10 ? `0${utcMinutes}` : utcMinutes;
  
  return `${hours12}:${minutesStr} ${ampm}`;
};

/**
 * Format Unix timestamp to Day of Week
 */
export const formatDay = (epochSeconds) => {
  if (!epochSeconds) return '';
  const date = new Date(epochSeconds * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

/**
 * Format Unix timestamp to Short Day
 */
export const formatShortDay = (epochSeconds) => {
  if (!epochSeconds) return '';
  const date = new Date(epochSeconds * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

/**
 * Get AQI level details
 */
export const getAqiDetails = (aqi) => {
  const levels = {
    1: {
      label: 'Good',
      color: '#10b981', // emerald-500
      bg: 'rgba(16, 185, 129, 0.1)',
      desc: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
    },
    2: {
      label: 'Fair',
      color: '#84cc16', // lime-500
      bg: 'rgba(132, 204, 22, 0.1)',
      desc: 'Air quality is acceptable; however, some pollutants may pose a moderate health concern for a very small number of people.',
    },
    3: {
      label: 'Moderate',
      color: '#eab308', // yellow-500
      bg: 'rgba(234, 179, 8, 0.1)',
      desc: 'Members of sensitive groups may experience health effects. The general public is not likely to be affected.',
    },
    4: {
      label: 'Poor',
      color: '#f97316', // orange-500
      bg: 'rgba(249, 115, 22, 0.1)',
      desc: 'Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects.',
    },
    5: {
      label: 'Very Poor',
      color: '#ef4444', // red-500
      bg: 'rgba(239, 68, 68, 0.1)',
      desc: 'Health warnings of emergency conditions. The entire population is more likely to be affected.',
    },
  };

  return levels[aqi] || { label: 'Unknown', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)', desc: 'No AQI details available.' };
};

/**
 * Get CSS theme class name based on OpenWeatherMap weather id
 */
export const getWeatherThemeClass = (weatherId) => {
  if (!weatherId) return 'theme-default';
  
  // OpenWeatherMap Weather Codes:
  // 2xx: Thunderstorm -> theme-stormy
  // 3xx: Drizzle -> theme-rainy
  // 5xx: Rain -> theme-rainy
  // 6xx: Snow -> theme-snowy
  // 7xx: Atmosphere (Fog, Mist, etc.) -> theme-cloudy
  // 800: Clear -> theme-sunny (or theme-night depending on icon, but let's do theme-sunny/clear)
  // 80x: Clouds -> theme-cloudy

  if (weatherId >= 200 && weatherId < 300) return 'theme-stormy';
  if (weatherId >= 300 && weatherId < 600) return 'theme-rainy';
  if (weatherId >= 600 && weatherId < 700) return 'theme-snowy';
  if (weatherId >= 700 && weatherId < 800) return 'theme-cloudy';
  if (weatherId === 800) return 'theme-sunny';
  if (weatherId > 800) return 'theme-cloudy';
  
  return 'theme-default';
};
