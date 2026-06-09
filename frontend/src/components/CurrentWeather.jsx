import React from 'react';
import { 
  Droplets, Wind, Sunrise, Sunset, Star, CloudRain, 
  Sun, Moon, Cloud, CloudSun, CloudMoon, CloudLightning, Snowflake, Thermometer, Compass 
} from 'lucide-react';
import { formatTemp, formatWind, formatTime } from '../utils/weatherHelpers';

// Helper to return beautiful Lucide React icons representing the OWM icon code
export const getWeatherIcon = (iconCode, size = 24, className = "") => {
  const iconMap = {
    '01d': <Sun size={size} className={className} style={{ color: '#f59e0b' }} />, // Yellow amber-500
    '01n': <Moon size={size} className={className} style={{ color: '#6366f1' }} />, // Indigo-500
    '02d': <CloudSun size={size} className={className} style={{ color: '#f59e0b' }} />,
    '02n': <CloudMoon size={size} className={className} style={{ color: '#6366f1' }} />,
    '03d': <Cloud size={size} className={className} style={{ color: '#94a3b8' }} />,
    '03n': <Cloud size={size} className={className} style={{ color: '#475569' }} />,
    '04d': <Cloud size={size} className={className} style={{ color: '#64748b' }} />,
    '04n': <Cloud size={size} className={className} style={{ color: '#334155' }} />,
    '09d': <CloudRain size={size} className={className} style={{ color: '#0ea5e9' }} />, // Sky-500
    '09n': <CloudRain size={size} className={className} style={{ color: '#0284c7' }} />,
    '10d': <CloudRain size={size} className={className} style={{ color: '#0ea5e9' }} />,
    '10n': <CloudRain size={size} className={className} style={{ color: '#0284c7' }} />,
    '11d': <CloudLightning size={size} className={className} style={{ color: '#7c3aed' }} />, // Purple-600
    '11n': <CloudLightning size={size} className={className} style={{ color: '#6d28d9' }} />,
    '13d': <Snowflake size={size} className={className} style={{ color: '#38bdf8' }} />, // Sky-400
    '13n': <Snowflake size={size} className={className} style={{ color: '#0ea5e9' }} />,
    '50d': <Wind size={size} className={className} style={{ color: '#64748b' }} />, // Mist/Fog
    '50n': <Wind size={size} className={className} style={{ color: '#475569' }} />
  };

  return iconMap[iconCode] || <Cloud size={size} className={className} style={{ color: '#64748b' }} />;
};

export const CurrentWeather = ({ weather, isCelsius, isFavorite, onToggleFavorite }) => {
  if (!weather) return null;

  const { name, main, weather: details, wind, sys, timezone, isMock, isFallback } = weather;
  const condition = details[0];
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="dashboard-main fade-in">
      {/* Fallback Banner if API is down */}
      {isFallback && (
        <div className="info-banner">
          <span>⚠️</span>
          <span>OpenWeatherMap API is currently unreachable. Displaying fallback simulated weather.</span>
        </div>
      )}
      {isMock && !isFallback && (
        <div className="info-banner" style={{ background: 'rgba(234, 179, 8, 0.08)', borderColor: 'rgba(234, 179, 8, 0.2)' }}>
          <span>💡</span>
          <span>No API Key Configured. Displaying interactive simulated weather.</span>
        </div>
      )}

      {/* Hero Weather Section */}
      <div className="glass-panel current-weather-hero">
        <div className="hero-header">
          <div className="location-meta">
            <h2>
              {name}, {sys.country}
              <button 
                className={`btn-favorite ${isFavorite ? 'is-fav' : ''}`}
                onClick={onToggleFavorite}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star size={22} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </h2>
            <p>{currentDate}</p>
          </div>
        </div>

        <div className="hero-body">
          <div className="temp-primary-wrapper">
            <div className="weather-icon-large-wrapper">
              {getWeatherIcon(condition.icon, 80, "weather-icon-large")}
            </div>
            <div>
              <h1 className="temp-large">{formatTemp(main.temp, isCelsius)}</h1>
              <div className="weather-desc-meta">
                <span className="weather-condition-title">{condition.description}</span>
                <span className="feels-like-text">
                  Feels like {formatTemp(main.feels_like, isCelsius)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of details */}
      <div className="weather-stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Droplets size={24} />
          </div>
          <div className="stat-info">
            <p>Humidity</p>
            <h4>{main.humidity}%</h4>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <Wind size={24} />
          </div>
          <div className="stat-info">
            <p>Wind Speed</p>
            <h4>{formatWind(wind.speed, isCelsius)}</h4>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <Sunrise size={24} />
          </div>
          <div className="stat-info">
            <p>Sunrise</p>
            <h4>{formatTime(sys.sunrise, timezone)}</h4>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
            <Sunset size={24} />
          </div>
          <div className="stat-info">
            <p>Sunset</p>
            <h4>{formatTime(sys.sunset, timezone)}</h4>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrentWeather;
