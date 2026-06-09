import React from 'react';
import { Star, X } from 'lucide-react';
import { formatTemp } from '../utils/weatherHelpers';
import { getWeatherIcon } from './CurrentWeather';

export const Favorites = ({ favorites = [], activeCity, onSelectFavorite, onRemoveFavorite, isCelsius }) => {
  if (favorites.length === 0) {
    return (
      <div className="glass-panel favorites-sidebar fade-in" style={{ padding: '1.25rem', textAlign: 'center' }}>
        <div className="favorites-header" style={{ justifyContent: 'center', color: 'var(--color-text-muted)' }}>
          <Star size={18} />
          <span>No Pinned Locations</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
          Pin cities using the star button on their cards for quick access here.
        </p>
      </div>
    );
  }

  return (
    <div className="favorites-sidebar fade-in">
      <div className="favorites-header">
        <Star size={18} style={{ color: '#eab308' }} fill="#eab308" />
        <h3>Pinned Locations</h3>
      </div>
      <div className="favorites-list">
        {favorites.map((fav) => {
          const isActive = activeCity && activeCity.toLowerCase() === fav.name.toLowerCase();
          return (
            <div 
              key={fav.name} 
              className={`glass-panel favorite-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectFavorite(fav.name)}
              style={{
                borderLeft: isActive ? '4px solid var(--color-primary)' : '1px solid var(--glass-border)'
              }}
            >
              <div className="favorite-info">
                <h4>{fav.name}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{fav.country}</p>
              </div>
              <div className="favorite-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  {getWeatherIcon(fav.icon, 24)}
                  <span className="favorite-temp">{formatTemp(fav.temp, isCelsius)}</span>
                </div>
                <button
                  className="btn-favorite-unpin"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFavorite(fav.name);
                  }}
                  title="Remove location"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Favorites;
