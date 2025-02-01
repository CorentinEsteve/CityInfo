import { navigateTo } from '../utils/NavigateTo';

export async function displayRandomCity(retryCount = 3) {
    try {
        const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchRandomCityV4`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const cityDataArray = await response.json();
        
        if (Array.isArray(cityDataArray) && cityDataArray.length > 0) {
            const cityData = cityDataArray[0];
            console.log("Received data:", cityData);

            if (cityData && cityData['Libellé_x']) {
                const cityLabel = cityData['Libellé_x'];
                const encodedCityName = encodeURIComponent(cityLabel);

                // Update the URL path to reflect the random city's name and display the city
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