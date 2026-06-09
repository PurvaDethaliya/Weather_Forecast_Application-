import React from 'react';

export const SkeletonLoader = ({ type = 'hero' }) => {
  if (type === 'hero') {
    return (
      <div className="glass-panel skeleton-hero fade-in" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <div className="skeleton" style={{ width: '180px', height: '2.25rem', marginBottom: '0.5rem' }} />
            <div className="skeleton" style={{ width: '100px', height: '1rem' }} />
          </div>
          <div className="skeleton" style={{ width: '2rem', height: '2rem', borderRadius: '50%' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div className="skeleton" style={{ width: '80px', height: '80px', borderRadius: '50%' }} />
            <div className="skeleton" style={{ width: '140px', height: '4.5rem' }} />
          </div>
          <div>
            <div className="skeleton" style={{ width: '120px', height: '1.5rem', marginBottom: '0.5rem' }} />
            <div className="skeleton" style={{ width: '80px', height: '1rem' }} />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'stats') {
    return (
      <div className="weather-stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-panel skeleton-stat skeleton" />
        ))}
      </div>
    );
  }

  if (type === 'forecast') {
    return (
      <div className="glass-panel forecast-container fade-in">
        <div className="skeleton" style={{ width: '150px', height: '1.5rem', marginBottom: '1.5rem' }} />
        <div className="forecast-list">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-panel skeleton-forecast skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (type === 'aqi') {
    return (
      <div className="glass-panel aqi-container fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div className="skeleton" style={{ width: '160px', height: '1.5rem' }} />
          <div className="skeleton" style={{ width: '70px', height: '1.5rem', borderRadius: '20px' }} />
        </div>
        <div className="aqi-body">
          <div className="skeleton" style={{ height: '100px', borderRadius: '8px' }} />
          <div className="aqi-pollutants-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: '70px', borderRadius: '8px' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
export default SkeletonLoader;
