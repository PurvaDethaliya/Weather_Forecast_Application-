import React, { useState, useEffect, useCallback } from 'react';
import { CloudSun, HelpCircle, Thermometer, Star } from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import { SearchBar } from './components/SearchBar';
import { CurrentWeather } from './components/CurrentWeather';
import { Forecast } from './components/Forecast';
import { AirQuality } from './components/AirQuality';
import { Favorites } from './components/Favorites';
import { WeatherAlerts } from './components/WeatherAlerts';
import { ThemeToggle } from './components/ThemeToggle';
import { UnitToggle } from './components/UnitToggle';
import { SkeletonLoader } from './components/SkeletonLoader';
import { getWeatherThemeClass } from './utils/weatherHelpers';

function App() {
  // Theme and unit states
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('weather_theme');
    if (saved) return saved;
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [isCelsius, setIsCelsius] = useState(() => {
    const saved = localStorage.getItem('weather_unit');
    return saved ? saved === 'celsius' : true;
  });

  // Favorites and History states
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('weather_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('weather_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Custom hook for weather API queries
  const {
    currentWeather,
    forecast,
    airQuality,
    loading,
    error,
    fetchWeatherByCity,
    fetchWeatherByCoords,
    clearError
  } = useWeather();

  // Apply Theme & Weather background gradients to body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('weather_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (currentWeather) {
      // Remove all theme classes
      document.body.className = '';
      
      // Add matching weather class
      const weatherId = currentWeather.weather[0].id;
      const themeClass = getWeatherThemeClass(weatherId);
      document.body.classList.add(themeClass);
    }
  }, [currentWeather]);

  // Geolocation trigger
  const handleGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeatherByCoords(latitude, longitude);
      },
      (err) => {
        console.warn('Geolocation access failed. Falling back to default city.', err);
        // Fallback to London
        fetchWeatherByCity('London');
      },
      { timeout: 5000 }
    );
  }, [fetchWeatherByCoords, fetchWeatherByCity]);

  // Initial load: request geolocation or search default city
  useEffect(() => {
    handleGeolocation();
  }, [handleGeolocation]);

  // Handle unit and theme toggles
  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleToggleUnit = () => {
    setIsCelsius(prev => {
      const next = !prev;
      localStorage.setItem('weather_unit', next ? 'celsius' : 'fahrenheit');
      return next;
    });
  };

  // Perform city search and manage history
  const handleSearch = async (city) => {
    const data = await fetchWeatherByCity(city);
    if (data) {
      setRecentSearches(prev => {
        // Remove city if already exists, then push to front
        const filtered = prev.filter(item => item.toLowerCase() !== city.toLowerCase());
        const updated = [data.name, ...filtered].slice(0, 5); // limit to 5
        localStorage.setItem('weather_history', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // Remove individual search from history
  const handleRemoveSearch = (city) => {
    setRecentSearches(prev => {
      const updated = prev.filter(item => item !== city);
      localStorage.setItem('weather_history', JSON.stringify(updated));
      return updated;
    });
  };

  // Toggle Favorite
  const handleToggleFavorite = () => {
    if (!currentWeather) return;

    const isFav = favorites.some(fav => fav.name.toLowerCase() === currentWeather.name.toLowerCase());
    
    setFavorites(prev => {
      let updated;
      if (isFav) {
        // Remove from favorites
        updated = prev.filter(fav => fav.name.toLowerCase() !== currentWeather.name.toLowerCase());
      } else {
        // Add to favorites with basic snapshot data
        const snapshot = {
          name: currentWeather.name,
          temp: currentWeather.main.temp,
          icon: currentWeather.weather[0].icon,
          country: currentWeather.sys.country
        };
        updated = [snapshot, ...prev];
      }
      localStorage.setItem('weather_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveFavorite = (cityName) => {
    setFavorites(prev => {
      const updated = prev.filter(fav => fav.name.toLowerCase() !== cityName.toLowerCase());
      localStorage.setItem('weather_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const isCurrentFavorite = currentWeather 
    ? favorites.some(fav => fav.name.toLowerCase() === currentWeather.name.toLowerCase())
    : false;

  return (
    <div className="app-container">
      {/* Header controls */}
      <header className="app-header">
        <div className="brand">
          <CloudSun className="brand-icon" />
          <h1>Aura Weather</h1>
        </div>
        <div className="header-controls">
          <UnitToggle isCelsius={isCelsius} onToggle={handleToggleUnit} />
          <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
        </div>
      </header>

      {/* Search Bar section */}
      <SearchBar 
        onSearch={handleSearch} 
        onGeolocation={handleGeolocation} 
        recentSearches={recentSearches}
        onRemoveSearch={handleRemoveSearch}
      />

      {/* Main Grid */}
      <div className="weather-grid">
        {/* Sidebar favorites */}
        <aside className="favorites-sidebar-wrapper">
          <Favorites 
            favorites={favorites} 
            activeCity={currentWeather?.name} 
            onSelectFavorite={handleSearch}
            onRemoveFavorite={handleRemoveFavorite}
            isCelsius={isCelsius}
          />
        </aside>

        {/* Content Panel */}
        <main className="dashboard-content">
          {error && (
            <div className="glass-panel error-container fade-in">
              <div className="error-icon-wrapper">
                <HelpCircle size={40} />
              </div>
              <h3>Oops! Weather Info Unavailable</h3>
              <p>{error}</p>
              <button className="btn-retry" onClick={clearError}>
                Dismiss
              </button>
            </div>
          )}

          {!error && loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <SkeletonLoader type="hero" />
              <SkeletonLoader type="stats" />
              <SkeletonLoader type="aqi" />
              <SkeletonLoader type="forecast" />
            </div>
          )}

          {!error && !loading && currentWeather && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Severe warnings banners */}
              <WeatherAlerts alerts={currentWeather.alerts} timezone={currentWeather.timezone} />
              
              {/* Weather info */}
              <CurrentWeather 
                weather={currentWeather} 
                isCelsius={isCelsius} 
                isFavorite={isCurrentFavorite}
                onToggleFavorite={handleToggleFavorite}
              />
              
              {/* Air Pollution index */}
              <AirQuality airQuality={airQuality} />

              {/* 5-day summaries */}
              <Forecast forecast={forecast} isCelsius={isCelsius} />
            </div>
          )}
        </main>
      </div>

      {/* Footer copyright */}
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Aura Weather Forecast. All rights reserved.</p>
        <p style={{ fontSize: '0.75rem', opacity: 0.8 }}>
          Powered securely by Node.js, Express, React, and OpenWeatherMap.
        </p>
      </footer>
    </div>
  );
}

export default App;
