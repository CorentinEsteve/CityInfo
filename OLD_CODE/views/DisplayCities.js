import { displaySingleCity } from './DisplaySingleCity';
import { displayFeaturedCities } from './DisplayFeaturedCities';

export async function displayCities(searchTerm) {
  
    document.getElementById('comparison-btn').style.display = 'none';
    document.getElementById('info').style.display = 'flex';
  
    // Initialize table first
    const container = document.querySelector('.city-cards');
    container.innerHTML = '';

    // If searchTerm is empty (ignoring whitespace), display featured cities "en vedette"
    if (!searchTerm.trim()) {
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
        <tbody id="cityTableBody">
        </tbody>
      </table>
    `;
    
    const tableBody = document.getElementById('cityTableBody');
    
    // Display a loader while fetching data
    const loaderRow = document.createElement('tr');
    loaderRow.className = 'city-row';
    loaderRow.innerHTML = '<td colspan="5" style="text-align: center;">' + '<img src="loader.svg" alt="Loading..." />' + '</td>';
    tableBody.appendChild(loaderRow);
    
    try {
      const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=${searchTerm}`);
      const allCityData = await response.json();
      // console.log("Received data:", allCityData);
  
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
      
      allCityData.forEach(cityData => {
        const cityName = cityData['Libellé_x'];
        const postalCode = cityData ? cityData.code_postal : 'N/A';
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
  
        cityRow.addEventListener('click', async () => {  // Note the async keyword
          document.getElementById('loader').style.display = 'flex'; // Show loader
          document.querySelector('.city-cards').style.display = 'none'; // Hide previous page
          const encodedCityName = encodeURIComponent(cityName);
          history.pushState({}, '', `/city/${encodedCityName}`);
          
          try {
              await displaySingleCity(cityName); // Note the await keyword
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
  }
  