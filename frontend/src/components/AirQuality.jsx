import React from 'react';
import { Wind } from 'lucide-react';
import { getAqiDetails } from '../utils/weatherHelpers';

export const AirQuality = ({ airQuality }) => {
  if (!airQuality || !airQuality.list || !airQuality.list[0]) return null;

  const aqiData = airQuality.list[0];
  const aqi = aqiData.main.aqi;
  const components = aqiData.components;
  const details = getAqiDetails(aqi);

  // Percentage for progress bar (1/5 is 20%, 5/5 is 100%)
  const aqiPercentage = (aqi / 5) * 100;

  return (
    <div className="glass-panel aqi-container fade-in">
      <div className="aqi-header">
        <h3>
          <Wind size={20} style={{ color: 'var(--color-primary)' }} />
          Air Quality Index
        </h3>
        <span 
          className="aqi-pill" 
          style={{ backgroundColor: details.bg, color: details.color }}
        >
          AQI {aqi} - {details.label}
        </span>
      </div>

      <div className="aqi-body">
        {/* Progress bar and description */}
        <div className="aqi-bar-container">
          <div className="aqi-bar-label">
            <span>Air Health Level</span>
            <span>{details.label}</span>
          </div>
          <div className="aqi-bar-track">
            <div 
              className="aqi-bar-fill" 
              style={{ 
                width: `${aqiPercentage}%`, 
                backgroundColor: details.color 
              }} 
            />
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: '1.4', marginTop: '0.5rem' }}>
            {details.desc}
          </p>
        </div>

        {/* Individual pollutants grid */}
        <div className="aqi-pollutants-grid">
          <div className="pollutant-card">
            <h5>PM2.5</h5>
            <p>{components.pm2_5}</p>
            <span>µg/m³</span>
          </div>
          <div className="pollutant-card">
            <h5>PM10</h5>
            <p>{components.pm10}</p>
            <span>µg/m³</span>
          </div>
          <div className="pollutant-card">
            <h5>NO₂</h5>
            <p>{components.no2}</p>
            <span>µg/m³</span>
          </div>
          <div className="pollutant-card">
            <h5>O₃</h5>
            <p>{components.o3}</p>
            <span>µg/m³</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AirQuality;
