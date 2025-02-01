import { displaySingleCity } from './DisplaySingleCity';
import { displayFeaturedCities } from './DisplayFeaturedCities';

export async function displayCities(searchTerm) {
  console.log('DisplayCities called with searchTerm:', searchTerm);
  
  // Wait a bit for DOM elements to be available
  await new Promise(resolve => setTimeout(resolve, 0));
  
  const comparisonBtn = document.getElementById('comparison-btn');
  const info = document.getElementById('info');
  const container = document.querySelector('.city-cards');
  
  if (!comparisonBtn || !info || !container) {
    console.error('Required DOM elements not found:', {
      comparisonBtn: !!comparisonBtn,
      info: !!info,
      container: !!container
    });
    // Instead of returning, retry after a short delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return displayCities(searchTerm);
  }
  
  comparisonBtn.style.display = 'none';
  info.style.display = 'flex';
  
  container.innerHTML = '';
  
  if (!searchTerm?.trim()) {
    console.log('Empty search term, displaying featured cities');
    await displayFeaturedCities();
  }
  
  container.innerHTML += `
    <h3>Toutes les villes</h3>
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
  `;
  
  const tableBody = document.getElementById('cityTableBody');
  if (!tableBody) {
    console.error('Table body element not found after creation');
    return;
  }
  
  const loaderRow = document.createElement('tr');
  loaderRow.className = 'city-row';
  loaderRow.innerHTML = '<td colspan="5" style="text-align: center;"><img src="/loader.svg" alt="Loading..." /></td>';
  tableBody.appendChild(loaderRow);
  
  try {
    console.log('Fetching cities data...');
    const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=${searchTerm}`);
    const allCityData = await response.json();
    console.log('Received cities data:', allCityData.length, 'cities');
    
    tableBody.innerHTML = '';
    
    if (allCityData.length === 0) {
      const noResultsRow = document.createElement('tr');
      noResultsRow.className = 'city-row';
      noResultsRow.innerHTML = '<td colspan="5" style="font-weight: 400;">Aucune ville ne correspond à cette recherche.</td>';
      tableBody.appendChild(noResultsRow);
      return;
    }
    
    allCityData.forEach(cityData => {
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
  
      cityRow.addEventListener('click', async () => {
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
      });
  
      tableBody.appendChild(cityRow);
    });
  
  } catch (error) {
    console.error('Error fetching cities:', error);
    const errorRow = document.createElement('tr');
    errorRow.className = 'city-row';
    errorRow.innerHTML = '<td colspan="5" style="font-weight: 400;">Rien à afficher</td>';
    tableBody.appendChild(errorRow);
  }
} 