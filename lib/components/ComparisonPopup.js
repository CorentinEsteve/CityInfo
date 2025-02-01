"use client";

import { compareCities } from './CompareCities';

export async function comparisonPopup() {
  // Wait for DOM to be ready
  await new Promise(resolve => setTimeout(resolve, 0));

  // Create the dimming overlay
  const overlay = document.createElement('div');
  overlay.id = 'popup-overlay';
  overlay.className = 'popup-overlay';

  // Append the overlay to the body
  document.body.appendChild(overlay);

  // Create the popup element
  const popup = document.createElement('div');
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
      <tbody id="cityTableBodyPopup"></tbody>
    </table>
  `;

  // Add close button and other event handlers
  setupPopupEventHandlers(popup, overlay);

  // Display the popup and overlay
  overlay.style.display = 'block';
  document.body.appendChild(popup);
  popup.style.display = 'block';

  // Initialize the search functionality
  initializeSearch();
}

function setupPopupEventHandlers(popup, overlay) {
  // Add close button
  const searchContainer = popup.querySelector('.search-container');
  const closeButton = document.createElement('span');
  closeButton.innerHTML = '<i class="fas fa-times"></i>';
  closeButton.className = 'close-btn';
  closeButton.id = 'close-popup';
  closeButton.addEventListener('click', () => closePopup(popup, overlay));
  searchContainer.appendChild(closeButton);

  // Add overlay click handler
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      closePopup(popup, overlay);
    }
  });
}

function closePopup(popup, overlay) {
  if (popup) document.body.removeChild(popup);
  if (overlay) document.body.removeChild(overlay);
}

async function initializeSearch() {
  const tableBody = document.getElementById('cityTableBodyPopup');
  const searchBar = document.getElementById('searchBarPopup');

  // Show initial loader
  showLoader(tableBody);

  // Add search input handler
  if (searchBar) {
    searchBar.addEventListener('input', () => {
      const searchTerm = searchBar.value.trim();
      fetchCityData(searchTerm, tableBody);
    });
  }

  // Initial fetch
  await fetchCityData('', tableBody);
}

function showLoader(tableBody) {
  tableBody.innerHTML = `
    <tr class="city-row">
      <td colspan="5" style="text-align: center;">
        <img src="/loader.svg" alt="Loading..." />
      </td>
    </tr>
  `;
}

async function fetchCityData(searchTerm, tableBody) {
  try {
    const response = await fetch(
      `https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesForComparisonV4?searchTerm=${searchTerm}`
    );
    const allCityData = await response.json();

    updateTableContent(allCityData, tableBody);
  } catch (error) {
    console.error('An error occurred:', error);
    showError(tableBody);
  }
}

function updateTableContent(allCityData, tableBody) {
  if (!tableBody) return;

  tableBody.innerHTML = '';

  if (allCityData.length === 0) {
    showNoResults(tableBody);
    return;
  }

  const path = window.location.pathname;
  const currentCity = path.includes('/city/')
    ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[0])
    : null;

  allCityData.forEach(cityData => {
    if (shouldSkipCity(cityData, currentCity)) return;
    appendCityRow(cityData, tableBody);
  });
}

function shouldSkipCity(cityData, currentCity) {
  const cityName = cityData['Libellé_x'];
  return currentCity && cityName.toLowerCase() === currentCity.toLowerCase();
}

function appendCityRow(cityData, tableBody) {
  const cityName = cityData['Libellé_x'];
  const postalCode = cityData.code_postal || 'N/A';
  const population = cityData.Population ? cityData.Population.toLocaleString('fr-FR') : 'N/A';

  const cityRow = document.createElement('tr');
  cityRow.className = 'city-row';
  cityRow.innerHTML = `
    <td>${cityName}</td>
    <td>${postalCode.toLocaleString('fr-FR')}</td>
    <td>${population.toLocaleString('fr-FR')}</td>
    <td class="arrow">
      <span class="arrow-icon"></span>
    </td>
  `;

  // Add the FontAwesome icon after the row is created
  const arrowCell = cityRow.querySelector('.arrow-icon');
  const arrowIcon = document.createElement('span');
  arrowIcon.innerHTML = `<i class="fas fa-arrow-right"></i>`;
  arrowCell.appendChild(arrowIcon);

  addRowClickHandler(cityRow, cityName);
  tableBody.appendChild(cityRow);
}

function addRowClickHandler(row, cityName) {
  row.addEventListener('click', async () => {
    const loader = document.getElementById('loader');
    const cityCards = document.querySelector('.city-cards');
    const popup = document.getElementById('popup');
    const overlay = document.getElementById('popup-overlay');

    if (loader) loader.style.display = 'flex';
    if (cityCards) cityCards.style.display = 'none';
    if (popup) popup.style.display = 'none';
    if (overlay) overlay.style.display = 'none';

    const path = window.location.pathname;
    const cityName1 = path.includes('/city/')
      ? decodeURIComponent(path.split('/city/')[1])
      : null;
    const encodedCityName = encodeURIComponent(cityName);

    history.pushState({}, '', `/city/${cityName1}-vs-${encodedCityName}`);

    try {
      await compareCities(cityName1, encodedCityName);
    } catch (error) {
      console.error("An error occurred while displaying the city:", error);
    } finally {
      if (loader) loader.style.display = 'none';
      if (cityCards) cityCards.style.display = 'block';
    }
  });
}

function showNoResults(tableBody) {
  tableBody.innerHTML = `
    <tr class="city-row">
      <td colspan="5" style="font-weight: 400;">
        Aucune ville ne correspond à cette recherche.
      </td>
    </tr>
  `;
}

function showError(tableBody) {
  tableBody.innerHTML = `
    <tr class="city-row">
      <td colspan="5" style="font-weight: 400;">
        Rien à afficher
      </td>
    </tr>
  `;
} 