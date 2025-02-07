import dns from 'dns';
// Force Node to prefer IPv4 addresses when resolving DNS – helps avoid EAI_AGAIN errors in production.
dns.setDefaultResultOrder('ipv4first');

// lib/cities.js
// Example implementation – replace with your data source.
let cachedCities = null;
let lastFetch = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function getAllCities() {
  // Use cached data if available and fresh
  if (cachedCities && (Date.now() - lastFetch < CACHE_DURATION)) {
    return cachedCities;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=',
      {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const cities = await response.json();
    
    // Validate and normalize the data
    const validCities = cities.filter(city => city && (city.name || city['Libellé_x']));
    
    // Update cache
    cachedCities = validCities;
    lastFetch = Date.now();

    return validCities;
  } catch (error) {
    console.error('Error fetching all cities:', error);
    // Return cached data if available, even if stale
    if (cachedCities) {
      console.log('Returning stale cached cities data');
      return cachedCities;
    }
    return [];
  }
} 