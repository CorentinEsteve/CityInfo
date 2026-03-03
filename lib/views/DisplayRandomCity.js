import { cityAPI } from '../utils/api';
import { navigateTo } from '../utils/NavigateTo';

export async function displayRandomCity(retryCount = 3) {
  try {
    const cityDataArray = await cityAPI.getRandomCity();
    
    if (Array.isArray(cityDataArray) && cityDataArray.length > 0) {
      const cityData = cityDataArray[0];
      if (cityData && cityData['Libellé_x']) {
        const cityLabel = cityData['Libellé_x'];
        const encodedCityName = encodeURIComponent(cityLabel);
        navigateTo(`/city/${encodedCityName}`);
      } else if (retryCount > 0) {
        console.warn('City data not valid, retrying...', cityData);
        await displayRandomCity(retryCount - 1);
      } else {
        throw new Error('Failed to fetch valid city data after several retries');
      }
    } else {
      console.warn('Empty or invalid data received:', cityDataArray);
    }
  } catch (error) {
    console.error('Error fetching random city:', error);
  }
} 
