import { displayCities } from '../views/DisplayCities';
import { displaySingleCity } from '../views/DisplaySingleCity';
import { displayFeaturedCities } from '../views/DisplayFeaturedCities';
import { showLoader } from './ShowLoader';

export async function navigateTo(path) {
    try {
    showLoader(true);
    
    if (typeof path !== 'string') {
        // Handle the case where 'path' is not a valid string
        throw new Error('Invalid path');
    }
    
    // Update the URL path
    history.pushState({}, '', path);
    
    if (path === '/') {
        await displayCities('');
    } else if (path === '/en-vedette') {
        await displayFeaturedCities();
    } else if (path.includes('/city/')) {
        const cityName = decodeURIComponent(path.split('/city/')[1]);
        if (cityName && cityName !== 'undefined') {
            await displaySingleCity(cityName);
        }
    }
    } catch (error) {
        console.error('Error navigating:', error);
    } finally {
        // Hide loader, display the page
        showLoader(false);
    }
}
