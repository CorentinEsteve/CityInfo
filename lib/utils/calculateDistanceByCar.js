"use client";

import { distanceAPI } from './api';

/**
 * Calculates travel distance by car from Paris to another city using TrueWay Matrix API
 * API documentation: https://rapidapi.com/trueway/api/trueway-matrix/
 * 
 * @param {string} destinationCityCoordinates - Format: "latitude,longitude"
 * @returns {Promise<{distance: number, duration: number}>} Distance in meters, duration in seconds
 */
export async function calculateDistanceByCar(destinationCityCoordinates) {
  // Guard against server-side rendering
  if (typeof window === 'undefined') {
    return { distance: 0, duration: 0 };
  }

  try {
    return await distanceAPI.getDistanceFromParis(destinationCityCoordinates);
  } catch (error) {
    console.error('Failed to calculate distance:', error);
    return { distance: 0, duration: 0 };
  }
} 