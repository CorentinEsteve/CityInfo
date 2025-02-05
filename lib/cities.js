// lib/cities.js
// Example implementation – replace with your data source.
export async function getAllCities() {
  try {
    const response = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=',
      {
        // Increase timeout for initial data fetch
        timeout: 30000,
        headers: {
          'Accept': 'application/json',
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const cities = await response.json();
    return cities.map(city => ({
      name: city['Libellé_x'],
      description: `Découvrez les données démographiques, économiques et environnementales de ${city['Libellé_x']}.`,
      updatedAt: new Date().toISOString()
    }));
  } catch (error) {
    console.error('Error fetching all cities:', error);
    // Return minimal set of cities if fetch fails
    return [
      { name: 'Paris', description: 'La ville lumière', updatedAt: new Date().toISOString() },
      { name: 'Lyon', description: 'Capitale gastronomique', updatedAt: new Date().toISOString() },
      { name: 'Marseille', description: 'La cité phocéenne', updatedAt: new Date().toISOString() }
    ];
  }
} 