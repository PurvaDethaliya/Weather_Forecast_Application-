import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { formatTime } from '../utils/weatherHelpers';

export const WeatherAlerts = ({ alerts = [], timezone = 0 }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {alerts.map((alert, idx) => (
        <div key={idx} className="alert-banner">
          <div className="alert-icon-wrapper">
            <ShieldAlert size={24} />
          </div>
          <div className="alert-content" style={{ flex: 1 }}>
            <h4>{alert.event}</h4>
            <p>{alert.description}</p>
            <div className="alert-meta">
              Issued by {alert.sender_name} | Active until {formatTime(alert.end, timezone)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WeatherAlerts;
