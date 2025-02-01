import { compareCities } from './CompareCities';

export async function comparisonPopup() {
    // Create the dimming overlay
    const overlay = document.createElement('div');
    overlay.id = 'popup-overlay';
    overlay.className = 'popup-overlay';

    // Append the overlay to the body
    document.body.appendChild(overlay);

    // Create the popup element
    var popup = document.createElement('div');
    popup.id = 'popup';
    popup.className = 'popup';

    // Set the innerHTML first
    popup.innerHTML = `
        <div class="search-container">
            <span class="search-icon"><i class="fas fa-search"></i></span>
            <input type="text" id="searchBarPopup" placeholder="Rechercher une ville">
        </div>

        <table>
            <thead>
            <tr>
                <th>Nom de la ville</th>
                <th>Code postal</th>
                <th>Population</th>
                <th></th>
            </tr>
            </thead>
            <tbody id="cityTableBodyPopup">
            </tbody>
        </table>
    `;

    // Get the search container div
    const searchContainer = popup.querySelector('.search-container');

    // Create the close button
    var closeButton = document.createElement('i');
    closeButton.className = 'fas fa-times close-btn';
    closeButton.id = 'close-popup';
    closeButton.addEventListener('click', function () {
        var popup = document.getElementById('popup');
        var overlay = document.getElementById('popup-overlay');

        if (popup) {
            document.body.removeChild(popup);
        }
        if (overlay) {
            document.body.removeChild(overlay);
        }
    });

    // Append close button to the search container
    searchContainer.appendChild(closeButton);

    // Display the dimming overlay
    overlay.style.display = 'block';

    // Append the popup to the body
    document.body.appendChild(popup);

    // Display the popup
    popup.style.display = 'block';

    // Add a click event listener to the overlay
    overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
            var popup = document.getElementById('popup');
            if (popup) {
                document.body.removeChild(popup);
            }
            document.body.removeChild(overlay); // Remove the overlay
        }
    });

    const tableBody = document.getElementById('cityTableBodyPopup');

    // Display a loader while fetching data
    const loaderRow = document.createElement('tr');
    loaderRow.className = 'city-row';
    loaderRow.innerHTML = '<td colspan="5" style="text-align: center;">' + '<img src="loader.svg" alt="Loading..." />' + '</td>';
    tableBody.appendChild(loaderRow);

    // Get the search input element
    const searchBar = document.getElementById('searchBarPopup');

    // Function to fetch and update city data
    const fetchCityData = async (searchTerm) => {
    try {
        const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesForComparisonV4?searchTerm=${searchTerm}`);
        const allCityData = await response.json();
        console.log("Received data:", allCityData);

        // Clear the table body
        tableBody.innerHTML = '';

        if (allCityData.length === 0) {
            // Show "No results" if nothing is found
            const noResultsRow = document.createElement('tr');
            noResultsRow.className = 'city-row';
            noResultsRow.innerHTML = '<td colspan="5" style="font-weight: 400;">Aucune ville ne correspond à cette recherche.</td>';
            tableBody.appendChild(noResultsRow);
            return;
        }

        // Get the current city from the URL
        const path = window.location.pathname;
        const currentCity = path.includes('/city/') ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[0]) : null;

        allCityData.forEach(cityData => {
        const cityName = cityData['Libellé_x'];

        // Skip the current city
        if (currentCity && cityName.toLowerCase() === currentCity.toLowerCase()) {
            return;
        }

        const postalCode = cityData ? cityData.code_postal : 'N/A';
        const population = cityData.Population ? cityData.Population.toLocaleString('fr-FR') : 'N/A';

        const cityRow = document.createElement('tr');
        cityRow.className = 'city-row';
        cityRow.innerHTML = `
            <td>${cityName}</td>
            <td>${postalCode.toLocaleString('fr-FR')}</td>
            <td>${population.toLocaleString('fr-FR')}</td>
            <td class="arrow"><i class="fas fa-arrow-right"></i></td>
        `;

        cityRow.addEventListener('click', async () => {
            document.getElementById('loader').style.display = 'flex'; // Show loader
            popup.style.display = 'none'; // Hide the popup when a city is clicked
            overlay.style.display = 'none'; // Hide the overlay when a city is clicked
            document.querySelector('.city-cards').style.display = 'none'; // Hide previous page
            const encodedCityName = encodeURIComponent(cityName);

            const path = window.location.pathname;
            const cityName1 = path.includes('/city/') ? decodeURIComponent(path.split('/city/')[1]) : null;
            history.pushState({}, '', `/city/${cityName1}-vs-${encodedCityName}`);

            try {
                await compareCities(cityName1, encodedCityName);
            } catch (error) {
                console.error("An error occurred while displaying the city:", error);
            } finally {
                document.getElementById('loader').style.display = 'none'; // Hide loader when done
                document.querySelector('.city-cards').style.display = 'block'; // Show content when done
            }
        });

        tableBody.appendChild(cityRow);
        });
    } catch (error) {
        console.error('An error occurred:', error);
        // Show an error message
        const errorRow = document.createElement('tr');
        errorRow.className = 'city-row';
        errorRow.innerHTML = '<td colspan="5" style="font-weight: 400;">Rien à afficher</td>';
        tableBody.appendChild(errorRow);
    }
    };

    // Add an input event listener to the search input
    searchBar.addEventListener('input', () => {
        const searchTerm = searchBar.value.trim();
        fetchCityData(searchTerm);
    });

    // Initialize with an empty search term
    fetchCityData('');
}