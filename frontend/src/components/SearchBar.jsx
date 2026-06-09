import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, History, X } from 'lucide-react';

export const SearchBar = ({ onSearch, onGeolocation, recentSearches = [], onRemoveSearch }) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown if user clicks outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  };

  const handleRecentClick = (city) => {
    setQuery(city);
    onSearch(city);
    setShowDropdown(false);
  };

  return (
    <div className="search-container" ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="search-bar-wrapper">
        <Search className="search-icon" size={20} style={{ color: 'var(--color-text-muted)', marginRight: '0.5rem' }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search for a city (e.g. London, Tokyo)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
        />
        
        {/* Geolocation Button */}
        <button
          type="button"
          className="btn-icon"
          onClick={onGeolocation}
          title="Use current location"
          style={{ marginRight: '0.5rem', width: '2.25rem', height: '2.25rem', border: 'none', background: 'transparent', boxShadow: 'none' }}
        >
          <MapPin size={18} style={{ color: 'var(--color-primary)' }} />
        </button>

        <button type="submit" className="search-btn">
          Find
        </button>
      </form>

      {/* Autocomplete / Recent Searches Dropdown */}
      {showDropdown && recentSearches.length > 0 && (
        <div className="glass-panel search-history-dropdown fade-in">
          <div style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600, borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <History size={12} />
            RECENT SEARCHES
          </div>
          {recentSearches.map((city) => (
            <div key={city} className="history-item">
              <div 
                className="history-item-label" 
                onClick={() => handleRecentClick(city)}
                style={{ flex: 1 }}
              >
                <MapPin size={14} style={{ color: 'var(--color-text-muted)' }} />
                <span>{city}</span>
              </div>
              <button
                type="button"
                className="history-item-remove"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveSearch(city);
                }}
                title="Remove from history"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
