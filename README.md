# Aura Weather Forecast Application

Aura Weather is a premium, full-stack weather forecasting application built using React.js for the frontend and Node.js with Express.js for the backend. It integrates securely with the OpenWeatherMap API while employing server-side caching, rate limiting, and inputs validation. 

If no OpenWeatherMap API key is configured, Aura Weather features a robust **Mock Weather Service** that automatically activates, serving realistic weather data for any location. This ensures the application works immediately out-of-the-box.

---

## Screenshots

### Light Mode Dashboard
![Aura Weather Light Mode](screenshots/dashboard_light.png)

### Dark Mode Dashboard
![Aura Weather Dark Mode](screenshots/dashboard_dark.png)

---

## Key Features

1. **City Search**: Query current weather conditions and 5-day forecasts for any city globally.
2. **Current Weather Conditions**: Temperature, Feels-like temperature, Humidity, Wind speed, Sunrise, Sunset, Weather description, and custom weather state icons.
3. **5-Day Forecast**: Shows Daily Summaries with temperature ranges (high/low) and conditions.
4. **Air Quality Index (AQI)**: Displays AQI rating (1-5) and specific pollutant metrics (PM2.5, PM10, CO, NO₂, O₃, SO₂).
5. **Severe Weather Alerts**: Synthesizes warning banners for extreme weather conditions (storms, freeze, heatwaves) based on the location.
6. **Geolocation Support**: Instantly detects and loads weather details for the user's current GPS location.
7. **Pinned Locations (Favorites)**: Add/remove cities to favorites, persisted locally.
8. **Recent Search History**: Persisted list of recently searched cities for quick navigation.
9. **Celsius & Fahrenheit Toggles**: Convert all temperatures on-screen instantly.
10. **Aesthetics & Theme**: Responsive layout with Premium Light and Dark modes. Includes glassmorphism designs and background gradient shifts that dynamically react to the active weather condition.

---

## Project Structure

```
project-2/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── controllers/     # Route controller endpoints
│   │   ├── middleware/      # Error handler, rate limiters, validation
│   │   ├── routes/          # Express route declarations
│   │   └── services/        # OWM API communication and caching
│   ├── .env.example
│   ├── .env                 # API keys and PORT config
│   ├── server.js            # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # UI components (CurrentWeather, Forecast, AQI, SearchBar, etc.)
│   │   ├── hooks/           # Custom React hooks (useWeather)
│   │   ├── utils/           # Time conversions and temperature helpers
│   │   ├── App.jsx          # Orchestrator app component
│   │   ├── index.css        # Premium Vanilla CSS stylesheet
│   │   └── main.jsx
│   ├── .env.example
│   ├── .env                 # API base URL configuration
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Technical Architecture

```
┌─────────────────┐       GET requests        ┌───────────────────────────────────┐
│  React Frontend │ ────────────────────────> │    Express.js Backend Proxy       │
└─────────────────┘                           └───────────────────────────────────┘
         ▲                                                      │
         │                                                      ▼
         │                                            ┌───────────────────┐
         │                                            │  Check Cache      │
         │                                            │  (memory-cache)   │
         │                                            └───────────────────┘
         │                                               │             │
         │                  JSON response                │ Hit         │ Miss
         │                                               ▼             ▼
         │                                            ┌─────┐    ┌─────────────┐
         └────────────────────────────────────────────│ 200 │ ◀─ │ API Key?    │
                                                      └─────┘    └─────────────┘
                                                                    │       │
                                                                Yes │       │ No
                                                                    ▼       ▼
                                                             ┌──────────┐ ┌──────────┐
                                                             │ OWM API  │ │ Mock     │
                                                             │ Fetch    │ │ Service  │
                                                             └──────────┘ └──────────┘
```

---
## Engineering Standards Applied

- **Security**: Express rate-limiting, Helmet security headers, CORS origin verification, and input validation filters.
- **Caching**: 10-minute caching for current weather and forecasts, 30-minute caching for air quality values using in-memory caches to reduce external API requests.
- **Robust Fallback**: Synthesized mock weather patterns dynamically mapped using string hashes when no API key is specified or during downtime.
- **Modularity**: Separation of concerns into controllers, services, router layers, and custom utilities.
- **Frontend Quality**: Glassmorphic panels, CSS theme variables, CSS skeleton shimmer animations, state synchronization with LocalStorage, and custom SVG icon mappings.
