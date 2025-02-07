// lib/cities.js
// Example implementation – replace with your data source.
let cachedCities = null;
let lastFetch = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function getAllCities() {
  console.log('=== getAllCities Start ===');
  console.log('Cache status:', {
    hasCachedData: !!cachedCities,
    cacheAge: Date.now() - lastFetch,
    isCacheValid: cachedCities && (Date.now() - lastFetch < CACHE_DURATION)
  });

  // Use cached data if available and fresh
  if (cachedCities && (Date.now() - lastFetch < CACHE_DURATION)) {
    console.log('Returning cached cities data');
    return cachedCities;
  }

  try {
    console.log('Fetching fresh cities data...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log('Fetch timeout triggered');
      controller.abort();
    }, 30000);

    const startTime = Date.now();
    console.log('Starting fetch request to MongoDB API');
    
    const response = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=',
      {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    const fetchTime = Date.now() - startTime;
    console.log(`Fetch completed in ${fetchTime}ms`);

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const cities = await response.json();
    console.log('Cities data parsed successfully:', {
      totalCities: cities.length,
      sampleCity: cities[0] ? {
        name: cities[0].name || cities[0]['Libellé_x'],
        population: cities[0].Population
      } : null
    });
    
    // Validate and normalize the data
    const validCities = cities.filter(city => city && (city.name || city['Libellé_x']));
    
    // Update cache
    cachedCities = validCities;
    lastFetch = Date.now();

    console.log('=== getAllCities End: Success ===');
    return validCities;
  } catch (error) {
    console.error('=== getAllCities Error ===', {
      errorName: error.name,
      errorMessage: error.message,
      errorCause: error.cause,
      stack: error.stack
    });

    // Return cached data if available, even if stale
    if (cachedCities) {
      console.log('Returning stale cached cities data as fallback');
      return cachedCities;
    }
    return [];
  }
} 