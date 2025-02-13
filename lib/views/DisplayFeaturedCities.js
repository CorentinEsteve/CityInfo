import { cityAPI } from '../utils/api';

export async function displayFeaturedCities() {
  try {
    const allCityData = await cityAPI.getCitiesByScore();
    
    // Take only top 4 cities
    const topCities = allCityData.slice(0, 4);
    
    return topCities.map(cityData => ({
      name: cityData['Libellé_x'],
      postalCode: cityData.code_postal || 'N/A',
      region: cityData.nom_region || 'N/A',
      score: parseFloat(cityData.CityScore).toFixed(1),
      population: cityData.Population ? cityData.Population.toLocaleString('fr-FR') : 'N/A'
    }));
  } catch (error) {
    console.error('Error fetching featured cities:', error);
    return [];
  }
} 