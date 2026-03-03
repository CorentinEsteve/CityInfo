// Internal Next.js API routes
const BASE_URL = '/api/cities';

const DEFAULT_TIMEOUT = 30000;

/**
 * Generic fetch function with timeout and error handling
 */
async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...options.headers,
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`HTTP error! Status: ${response.status}${body ? ` - ${body}` : ''}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Fetch error:', {
      url,
      errorName: error.name,
      errorMessage: error.message,
      errorCause: error.cause,
    });
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * City-related API endpoints
 */
export const cityAPI = {
  async getAllCities() {
    // Default list for UI pickers; avoid expensive full-collection sorting.
    return fetchWithTimeout(`${BASE_URL}?searchTerm=&limit=10`);
  },

  async getCityByName(cityName) {
    if (!cityName) throw new Error('City name is required');
    return fetchWithTimeout(`${BASE_URL}/${encodeURIComponent(cityName)}`);
  },

  async searchCities(searchTerm = '') {
    const encodedSearch = encodeURIComponent(searchTerm);
    return fetchWithTimeout(`${BASE_URL}?searchTerm=${encodedSearch}&limit=50`);
  },

  async getRandomCity() {
    return fetchWithTimeout(`${BASE_URL}/random`);
  },

  async getCitiesByScore() {
    return fetchWithTimeout(`${BASE_URL}/score?limit=50`);
  },
};

/**
 * Business-related API endpoints
 */
export const businessAPI = {
  async getBusinesses(coordinates, radius, type) {
    // MongoDB App Services endpoint is deprecated in this project.
    // Keep a stable fallback so city rendering does not fail.
    return [];
  },
};

/**
 * Distance calculation API
 */
export const distanceAPI = {
  async getDistanceFromParis(destinationCoords) {
    if (!destinationCoords) return { distance: 0, duration: 0 };

    const parisCoords = '48.8566,2.3522';
    if (destinationCoords === parisCoords) return { distance: 0, duration: 0 };

    if (typeof window === 'undefined' || !process.env.NEXT_PUBLIC_RAPIDAPI_KEY) {
      console.warn('RapidAPI key not available or running on server');
      return { distance: 0, duration: 0 };
    }

    const url = 'https://trueway-matrix.p.rapidapi.com/CalculateDrivingMatrix';
    const options = {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': process.env.NEXT_PUBLIC_RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'trueway-matrix.p.rapidapi.com',
      },
      body: JSON.stringify({
        origins: [parisCoords],
        destinations: [destinationCoords],
      }),
    };

    try {
      const data = await fetchWithTimeout(url, options);
      return {
        distance: data?.distances?.[0]?.[0] || 0,
        duration: data?.durations?.[0]?.[0] || 0,
      };
    } catch (error) {
      console.error('Distance API error:', error);
      return { distance: 0, duration: 0 };
    }
  },
};
