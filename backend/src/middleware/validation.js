import { ApiError } from './errorHandler.js';

export const validateWeatherQuery = (req, res, next) => {
  const { city, lat, lon } = req.query;

  if (!city && !lat && !lon) {
    return next(new ApiError(400, 'Either city name or coordinates (lat, lon) must be provided.'));
  }

  if (city) {
    const trimmedCity = city.trim();
    if (trimmedCity.length === 0) {
      return next(new ApiError(400, 'City name cannot be empty.'));
    }
    if (trimmedCity.length > 100) {
      return next(new ApiError(400, 'City name is too long.'));
    }
    // Prevent script injections and other unsafe characters but allow spaces, accents, dashes, apostrophes, and commas
    const cityRegex = /^[a-zA-Z0-9\s\-',.áéíóúüñÁÉÍÓÚÜÑçÇâêîôûÂÊÎÔÛèàùÈÀÙ]+$/;
    if (!cityRegex.test(trimmedCity)) {
      return next(new ApiError(400, 'City name contains invalid characters.'));
    }
  } else {
    // If city is not provided, lat and lon are required
    if (!lat || !lon) {
      return next(new ApiError(400, 'Both latitude (lat) and longitude (lon) are required.'));
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      return next(new ApiError(400, 'Latitude must be a valid number between -90 and 90.'));
    }

    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      return next(new ApiError(400, 'Longitude must be a valid number between -180 and 180.'));
    }
  }

  next();
};

export const validateCoordinates = (req, res, next) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return next(new ApiError(400, 'Both latitude (lat) and longitude (lon) are required.'));
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);

  if (isNaN(latitude) || latitude < -90 || latitude > 90) {
    return next(new ApiError(400, 'Latitude must be a valid number between -90 and 90.'));
  }

  if (isNaN(longitude) || longitude < -180 || longitude > 180) {
    return next(new ApiError(400, 'Longitude must be a valid number between -180 and 180.'));
  }

  next();
};
