"use client";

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

  const apiKey = '6a5e5b1c16msh6b26dc0404687d5p1e8604jsne2f08703f922';
  const parisCoordinates = '48.8566,2.3522';
  const url = `https://trueway-matrix.p.rapidapi.com/CalculateDrivingMatrix?origins=${parisCoordinates}&destinations=${destinationCityCoordinates}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'trueway-matrix.p.rapidapi.com'
      }
    });

    if (!response.ok) {
      console.error(`Error fetching distance: ${response.statusText}`);
      return { distance: 0, duration: 0 };
    }

    const data = await response.json();

    // Validate the response data
    if (!data?.distances?.[0]?.[0] || !data?.durations?.[0]?.[0]) {
      console.error('Invalid response data structure:', data);
      return { distance: 0, duration: 0 };
    }

    return {
      distance: data.distances[0][0], // Distance in meters
      duration: data.durations[0][0]  // Duration in seconds
    };

  } catch (error) {
    console.error('Failed to calculate distance:', error);
    return { distance: 0, duration: 0 };
  }
} 