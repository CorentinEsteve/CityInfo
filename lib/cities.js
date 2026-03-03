import { cityAPI } from './utils/api';

let cachedCities = null;
let lastFetch = 0;
const CACHE_DURATION = 5 * 60 * 1000;

export async function getAllCities() {
  if (cachedCities && Date.now() - lastFetch < CACHE_DURATION) {
    return cachedCities;
  }

  try {
    let cities;

    if (typeof window === 'undefined') {
      const { getCitiesByPopulation } = await import('./server/citiesRepository');
      cities = await getCitiesByPopulation('', 0);
    } else {
      cities = await cityAPI.getAllCities();
    }

    const validCities = (cities || []).filter(
      (city) => city && (city.name || city['Libellé_x'])
    );

    cachedCities = validCities;
    lastFetch = Date.now();

    return validCities;
  } catch (error) {
    console.error('getAllCities failed:', error);

    if (cachedCities) {
      return cachedCities;
    }

    return [];
  }
}
