// Base URL for MongoDB Realm API
const BASE_URL = 'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint';

// Common fetch configuration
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
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', {
      url,
      errorName: error.name,
      errorMessage: error.message,
      errorCause: error.cause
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
  // Get all cities
  async getAllCities() {
    return fetchWithTimeout(`${BASE_URL}/fetchCitiesByPopulationV4?searchTerm=`);
  },

  // Get single city data
  async getCityByName(cityName) {
    if (!cityName) throw new Error('City name is required');
    return fetchWithTimeout(`${BASE_URL}/fetchSingleCityV4?cityLabel=${encodeURIComponent(cityName)}`);
  },

  // Get cities by search term
  async searchCities(searchTerm = '') {
    return fetchWithTimeout(`${BASE_URL}/fetchCitiesByPopulationV4?searchTerm=${encodeURIComponent(searchTerm)}`);
  },

  // Get random city
  async getRandomCity() {
    return fetchWithTimeout(`${BASE_URL}/fetchRandomCityV4`);
  },

  // Get cities sorted by score
  async getCitiesByScore() {
    return fetchWithTimeout(`${BASE_URL}/fetchCitiesByScoreV4`);
  }
};

/**
 * Business-related API endpoints
 */
export const businessAPI = {
  async getBusinesses(coordinates, radius, type) {
    const app = new Realm.App({ id: "villedefranceapp-uiuvw" });
    const credentials = Realm.Credentials.anonymous();
    const user = await app.logIn(credentials);
    return user.functions.fetchBusiness(coordinates, radius, type);
  }
};

/**
 * Distance calculation API
 */
export const distanceAPI = {
  async getDistanceFromParis(destinationCoords) {
    if (!destinationCoords) return { distance: 0, duration: 0 };
    
    const parisCoords = '48.8566,2.3522';
    if (destinationCoords === parisCoords) return { distance: 0, duration: 0 };

    // Check if we're on the client side and have the API key
    if (typeof window === 'undefined' || !process.env.NEXT_PUBLIC_RAPIDAPI_KEY) {
      console.warn('RapidAPI key not available or running on server');
      return { distance: 0, duration: 0 };
    }

    const url = `https://trueway-matrix.p.rapidapi.com/CalculateDrivingMatrix`;
    const options = {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': process.env.NEXT_PUBLIC_RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'trueway-matrix.p.rapidapi.com'
      },
      body: JSON.stringify({
        origins: [parisCoords],
        destinations: [destinationCoords]
      })
    };

    try {
      const data = await fetchWithTimeout(url, options);
      return {
        distance: data?.distances?.[0]?.[0] || 0,
        duration: data?.durations?.[0]?.[0] || 0
      };
    } catch (error) {
      console.error('Distance API error:', error);
      return { distance: 0, duration: 0 };
    }
  }
}; 