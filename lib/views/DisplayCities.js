import { displaySingleCity } from './DisplaySingleCity';
import { displayFeaturedCities } from './DisplayFeaturedCities';
import { useRouter } from 'next/router';

export async function displayCities(searchTerm) {
  const container = document.querySelector('.city-cards');
  const stats = document.querySelector('.stats');
  
  if (!container) {
    console.error('Container not found');
    return;
  }
  
  if (!searchTerm?.trim()) {
    container.innerHTML = '';
    stats.style.display = 'flex';
    return;
  }
  
  // Hide stats when showing search results
  stats.style.display = 'none';
  
  container.innerHTML = `
    <div class="search-results">
      <table id="cityTable">
        <thead>
          <tr>
            <th>Nom de la ville</th>
            <th>Code postal</th>
            <th>Population</th>
            <th>CityScore</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="cityTableBody"></tbody>
      </table>
    </div>
  `;
  
  const tableBody = document.getElementById('cityTableBody');
  if (!tableBody) {
    console.error('Table body element not found after creation');
    return;
  }
  
  // Show loading state
  const loaderRow = document.createElement('tr');
  loaderRow.className = 'city-row';
  loaderRow.innerHTML = '<td colspan="5" style="text-align: center;"><img src="/loader.svg" alt="Loading..." /></td>';
  tableBody.appendChild(loaderRow);
  
  try {
    const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=${searchTerm}`);
    const allCityData = await response.json();
    
    tableBody.innerHTML = '';
    
    if (allCityData.length === 0) {
      const noResultsRow = document.createElement('tr');
      noResultsRow.className = 'city-row';
      noResultsRow.innerHTML = '<td colspan="5" style="text-align: center; padding: 2rem;">Aucune ville ne correspond à cette recherche.</td>';
      tableBody.appendChild(noResultsRow);
      return;
    }
    
    allCityData.forEach(cityData => {
      const cityRow = createCityRow(cityData);
      tableBody.appendChild(cityRow);
    });
  
  } catch (error) {
    console.error('Error fetching cities:', error);
    tableBody.innerHTML = '<tr class="city-row"><td colspan="5" style="text-align: center; padding: 2rem;">Une erreur est survenue</td></tr>';
  }
}

function createCityRow(cityData) {
  const cityName = cityData['Libellé_x'];
  const postalCode = cityData.code_postal || 'N/A';
  const population = cityData.Population ? cityData.Population.toLocaleString('fr-FR') : 'N/A';
  const score = parseFloat(cityData.CityScore).toFixed(1);

  const cityRow = document.createElement('tr');
  cityRow.className = 'city-row';
  cityRow.innerHTML = `
    <td>${cityName}</td>
    <td>${postalCode.toLocaleString('fr-FR')}</td>
    <td>${population.toLocaleString('fr-FR')}</td>
    <td>${score} / 10</td>
    <td class="arrow"><i class="fas fa-arrow-right"></i></td>
  `;

  cityRow.addEventListener('click', () => handleCityClick(cityName));
  return cityRow;
}

async function handleCityClick(cityName) {
  document.getElementById('loader').style.display = 'flex';
  document.querySelector('.city-cards').style.display = 'none';
  
  const encodedCityName = encodeURIComponent(cityName);
  history.pushState({}, '', `/city/${encodedCityName}`);
  
  try {
    await displaySingleCity(cityName);
  } catch (error) {
    console.error("An error occurred while displaying the city:", error);
  } finally {
    document.getElementById('loader').style.display = 'none';
    document.querySelector('.city-cards').style.display = 'block';
  }
} 