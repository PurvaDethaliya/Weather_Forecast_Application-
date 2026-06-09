// Deterministic hash function for city names to generate consistent mock data
const getHashCode = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
};

// Major predefined cities with coordinates and weather behaviors
const PREDEFINED_CITIES = [
  { name: 'New York', lat: 40.7128, lon: -74.0060, country: 'US', timezone: -18000, type: 'moderate' },
  { name: 'London', lat: 51.5074, lon: -0.1278, country: 'GB', timezone: 3600, type: 'rainy' },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: 'JP', timezone: 32400, type: 'moderate' },
  { name: 'Cairo', lat: 30.0444, lon: 31.2357, country: 'EG', timezone: 10800, type: 'hot' },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093, country: 'AU', timezone: 36000, type: 'warm' },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777, country: 'IN', timezone: 19800, type: 'tropical' },
  { name: 'Reykjavik', lat: 64.1466, lon: -21.9426, country: 'IS', timezone: 0, type: 'cold' },
  { name: 'Amazon Rainforest', lat: -3.4653, lon: -62.2159, country: 'BR', timezone: -14400, type: 'stormy' }
];

// Helper to find a close predefined city or return standard defaults
const resolveLocationInfo = (city, lat, lon) => {
  if (city) {
    const searchName = city.toLowerCase().trim();
    const found = PREDEFINED_CITIES.find(c => c.name.toLowerCase() === searchName);
    if (found) return found;

    // Generate deterministic properties if not found
    const hash = getHashCode(searchName);
    const latGen = ((hash % 140) - 70); // -70 to 70
    const lonGen = ((hash % 360) - 180); // -180 to 180
    const types = ['moderate', 'rainy', 'hot', 'warm', 'cold', 'stormy', 'cloudy'];
    const type = types[hash % types.length];
    
    // Simple timezone calculation (approx. 1 hour per 15 degrees)
    const timezone = Math.round(lonGen / 15) * 3600;

    return {
      name: city.charAt(0).toUpperCase() + city.slice(1),
      lat: parseFloat(latGen.toFixed(4)),
      lon: parseFloat(lonGen.toFixed(4)),
      country: hash % 2 === 0 ? 'US' : 'INT',
      timezone,
      type
    };
  }

  // Coordinate lookup
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);

  // Find closest predefined city
  let closest = PREDEFINED_CITIES[0];
  let minDist = Infinity;
  for (const c of PREDEFINED_CITIES) {
    const dist = Math.sqrt(Math.pow(c.lat - latitude, 2) + Math.pow(c.lon - longitude, 2));
    if (dist < minDist) {
      minDist = dist;
      closest = c;
    }
  }

  // If reasonably close (within 3 degrees), return it
  if (minDist < 3.0) {
    return closest;
  }

  // Otherwise generate based on coordinates
  const coordString = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const hash = getHashCode(coordString);
  const types = ['moderate', 'rainy', 'hot', 'warm', 'cold', 'stormy', 'cloudy'];
  
  // Decide type based on latitude
  let type = 'moderate';
  if (Math.abs(latitude) < 15) type = 'tropical';
  else if (Math.abs(latitude) > 55) type = 'cold';
  else if (Math.abs(latitude) < 30 && hash % 2 === 0) type = 'hot';
  else type = types[hash % types.length];

  const timezone = Math.round(longitude / 15) * 3600;

  return {
    name: `Region (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`,
    lat: latitude,
    lon: longitude,
    country: 'LOC',
    timezone,
    type
  };
};

// Generates weather state details based on location type
const getWeatherState = (type, hash) => {
  const currentHour = new Date().getHours();
  const isNight = currentHour < 6 || currentHour > 18;

  switch (type) {
    case 'rainy':
      return {
        id: 500,
        main: 'Rain',
        description: 'light rain',
        icon: isNight ? '10n' : '10d',
        tempBase: 12,
        tempVar: 4,
        humidity: 85,
        windSpeed: 4.5,
        clouds: 90
      };
    case 'hot':
      return {
        id: 800,
        main: 'Clear',
        description: 'clear sky',
        icon: isNight ? '01n' : '01d',
        tempBase: 35,
        tempVar: 6,
        humidity: 20,
        windSpeed: 2.1,
        clouds: 5
      };
    case 'cold':
      return {
        id: 600,
        main: 'Snow',
        description: 'light snow',
        icon: isNight ? '13n' : '13d',
        tempBase: -3,
        tempVar: 5,
        humidity: 78,
        windSpeed: 5.2,
        clouds: 80
      };
    case 'stormy':
      return {
        id: 211,
        main: 'Thunderstorm',
        description: 'thunderstorm with rain',
        icon: isNight ? '11n' : '11d',
        tempBase: 22,
        tempVar: 3,
        humidity: 90,
        windSpeed: 8.5,
        clouds: 100
      };
    case 'tropical':
      return {
        id: 501,
        main: 'Rain',
        description: 'moderate tropical rain',
        icon: isNight ? '09n' : '09d',
        tempBase: 28,
        tempVar: 2,
        humidity: 88,
        windSpeed: 3.5,
        clouds: 75
      };
    case 'cloudy':
      return {
        id: 803,
        main: 'Clouds',
        description: 'broken clouds',
        icon: isNight ? '04n' : '04d',
        tempBase: 16,
        tempVar: 5,
        humidity: 65,
        windSpeed: 3.2,
        clouds: 75
      };
    case 'moderate':
    default:
      return {
        id: 801,
        main: 'Clouds',
        description: 'few clouds',
        icon: isNight ? '02n' : '02d',
        tempBase: 20,
        tempVar: 6,
        humidity: 50,
        windSpeed: 2.8,
        clouds: 20
      };
  }
};

export const generateCurrentWeather = (city, lat, lon) => {
  const loc = resolveLocationInfo(city, lat, lon);
  const hash = getHashCode(loc.name);
  const state = getWeatherState(loc.type, hash);

  // Fluctuates temperature slightly based on current minutes/seconds so it's dynamic
  const date = new Date();
  const timeOffset = Math.sin(date.getMinutes() / 10) * 1.5;
  const temp = parseFloat((state.tempBase + timeOffset).toFixed(1));
  const feelsLike = parseFloat((temp + (state.humidity > 60 ? 1 : -1)).toFixed(1));

  // Ephemeral Sunrise/Sunset times
  const baseTime = Math.floor(Date.now() / 1000);
  const dayInSeconds = 86400;
  const sunrise = baseTime - (baseTime % dayInSeconds) + (6 * 3600) - loc.timezone;
  const sunset = baseTime - (baseTime % dayInSeconds) + (18 * 3600) - loc.timezone;

  return {
    coord: { lon: loc.lon, lat: loc.lat },
    weather: [
      {
        id: state.id,
        main: state.main,
        description: state.description,
        icon: state.icon
      }
    ],
    base: 'stations',
    main: {
      temp,
      feels_like: feelsLike,
      temp_min: parseFloat((temp - 3).toFixed(1)),
      temp_max: parseFloat((temp + 3).toFixed(1)),
      pressure: 1013 + Math.round(timeOffset),
      humidity: Math.min(100, Math.max(0, state.humidity + Math.round(timeOffset * 2)))
    },
    visibility: 10000,
    wind: {
      speed: parseFloat((state.windSpeed + timeOffset * 0.5).toFixed(1)),
      deg: (hash % 36) * 10
    },
    clouds: { all: state.clouds },
    dt: baseTime,
    sys: {
      type: 1,
      id: hash % 10000,
      country: loc.country,
      sunrise,
      sunset
    },
    timezone: loc.timezone,
    id: hash,
    name: loc.name,
    cod: 200,
    // Add mock indicator so client knows
    isMock: true
  };
};

export const generateForecast = (city, lat, lon) => {
  const loc = resolveLocationInfo(city, lat, lon);
  const hash = getHashCode(loc.name);
  const state = getWeatherState(loc.type, hash);
  const currentBaseTime = Math.floor(Date.now() / 1000);
  const baseTime3Hour = currentBaseTime - (currentBaseTime % 10800); // round to 3 hours

  const list = [];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  // OpenWeatherMap 5-day/3-hour forecast returns 40 intervals
  for (let i = 0; i < 40; i++) {
    const intervalTime = baseTime3Hour + (i * 10800);
    const dateObj = new Date(intervalTime * 1000);
    
    // Make temperatures cycle daily (colder at night, warmer in afternoon)
    const hour = dateObj.getHours();
    const dailyCycle = -Math.cos((hour - 4) * Math.PI / 12) * 5; // max temp around 4 PM, min at 4 AM
    const weatherTrend = Math.sin(i / 8) * 2; // subtle multi-day pattern

    const temp = parseFloat((state.tempBase + dailyCycle + weatherTrend).toFixed(1));
    const feelsLike = parseFloat((temp + (state.humidity > 60 ? 1 : -1)).toFixed(1));

    // Dynamic weather states over the course of 5 days
    let currentId = state.id;
    let currentMain = state.main;
    let currentDesc = state.description;
    let currentIcon = state.icon;

    // Shift weather patterns for variation (e.g. Day 3 becomes rainy/sunny)
    const dayIndex = Math.floor(i / 8);
    const isNight = hour < 6 || hour > 18;

    if (dayIndex % 2 === 1 && loc.type === 'moderate') {
      currentId = 500;
      currentMain = 'Rain';
      currentDesc = 'light shower';
      currentIcon = isNight ? '09n' : '09d';
    } else if (dayIndex % 3 === 2 && loc.type === 'rainy') {
      currentId = 801;
      currentMain = 'Clouds';
      currentDesc = 'scattered clouds';
      currentIcon = isNight ? '02n' : '02d';
    }

    list.push({
      dt: intervalTime,
      main: {
        temp,
        feels_like: feelsLike,
        temp_min: parseFloat((temp - 1).toFixed(1)),
        temp_max: parseFloat((temp + 1).toFixed(1)),
        pressure: 1013 + Math.round(weatherTrend),
        humidity: Math.min(100, Math.max(0, state.humidity - Math.round(dailyCycle * 2))),
        temp_kf: 0
      },
      weather: [
        {
          id: currentId,
          main: currentMain,
          description: currentDesc,
          icon: currentIcon
        }
      ],
      clouds: { all: Math.min(100, Math.max(0, state.clouds + Math.round(dailyCycle * 5))) },
      wind: {
        speed: parseFloat((state.windSpeed + Math.abs(weatherTrend)).toFixed(1)),
        deg: ((hash + i) % 36) * 10
      },
      visibility: 10000,
      pop: currentMain === 'Rain' || currentMain === 'Thunderstorm' ? 0.6 + (dayIndex * 0.1) : 0,
      dt_txt: dateObj.toISOString().replace('T', ' ').substring(0, 19)
    });
  }

  const dayInSeconds = 86400;
  const sunrise = currentBaseTime - (currentBaseTime % dayInSeconds) + (6 * 3600) - loc.timezone;
  const sunset = currentBaseTime - (currentBaseTime % dayInSeconds) + (18 * 3600) - loc.timezone;

  return {
    cod: '200',
    message: 0,
    cnt: 40,
    list,
    city: {
      id: hash,
      name: loc.name,
      coord: { lat: loc.lat, lon: loc.lon },
      country: loc.country,
      population: 1000000 + (hash % 9000000),
      timezone: loc.timezone,
      sunrise,
      sunset
    },
    isMock: true
  };
};

export const generateAirQuality = (lat, lon) => {
  const loc = resolveLocationInfo(null, lat, lon);
  const hash = getHashCode(`${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`);

  // AQI ranges from 1 (Good) to 5 (Very Poor)
  // Base AQI depends on city type
  let baseAqi = 1;
  if (loc.type === 'hot') baseAqi = 2; // dry/dusty
  else if (loc.name.includes('Mumbai') || loc.name.includes('New York')) baseAqi = 3; // urban

  // Add random fluctuation
  const aqi = Math.min(5, Math.max(1, baseAqi + (hash % 2)));

  // Generate pollutant values based on AQI level
  const scale = aqi;
  return {
    coord: [parseFloat(lat), parseFloat(lon)],
    list: [
      {
        dt: Math.floor(Date.now() / 1000),
        main: {
          aqi
        },
        components: {
          co: parseFloat((150 * scale + (hash % 100)).toFixed(1)),
          no: parseFloat((0.2 * scale + (hash % 2) * 0.1).toFixed(2)),
          no2: parseFloat((5 * scale + (hash % 10)).toFixed(1)),
          o3: parseFloat((25 * scale + (hash % 30)).toFixed(1)),
          so2: parseFloat((1 * scale + (hash % 5) * 0.5).toFixed(1)),
          pm2_5: parseFloat((5 * scale * scale + (hash % 8)).toFixed(1)),
          pm10: parseFloat((10 * scale * scale + (hash % 15)).toFixed(1)),
          nh3: parseFloat((0.5 * scale).toFixed(1))
        }
      }
    ],
    isMock: true
  };
};

// Generates dynamic severe weather alerts based on conditions
export const getMockWeatherAlerts = (cityType, cityName) => {
  const alerts = [];
  if (cityType === 'stormy') {
    alerts.push({
      sender_name: 'National Meteorological Service',
      event: 'Severe Thunderstorm Warning',
      start: Math.floor(Date.now() / 1000) - 3600,
      end: Math.floor(Date.now() / 1000) + 7200,
      description: `A severe thunderstorm capable of producing heavy downpours, frequent lightning, and gusty winds is currently affecting ${cityName} and surrounding areas. Residents are advised to seek shelter indoors and secure loose outdoor items.`,
      tags: ['Thunderstorm', 'Wind', 'Rain']
    });
  } else if (cityType === 'hot') {
    alerts.push({
      sender_name: 'Environmental Health Agency',
      event: 'Extreme Heat Advisory',
      start: Math.floor(Date.now() / 1000) - 7200,
      end: Math.floor(Date.now() / 1000) + 28800,
      description: `Dangerously hot conditions with temperatures exceeding 38°C (100°F) are expected. High humidity levels will combine to create a heat index of up to 42°C. Extreme heat will significantly increase the risk of heat-related illnesses. Drink plenty of fluids, stay in an air-conditioned room, and stay out of the sun.`,
      tags: ['Heat', 'Health']
    });
  } else if (cityType === 'cold') {
    alerts.push({
      sender_name: 'Department of Public Safety',
      event: 'Winter Weather Warning',
      start: Math.floor(Date.now() / 1000) - 1800,
      end: Math.floor(Date.now() / 1000) + 14400,
      description: `Heavy snow and blowing snow will result in hazardous travel conditions. Total snow accumulations of 10 to 20 cm are expected, with wind gusts up to 50 km/h causing blowing snow and reduced visibilities. Avoid non-essential travel.`,
      tags: ['Snow', 'Ice', 'Cold']
    });
  }
  return alerts;
};
