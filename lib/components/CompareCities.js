"use client";

import { fetchCityData } from '../utils/FetchCityData';
import { initializeTemperatureComparisonChart } from '../integration/Charts';
import { generateMap2 } from '../integration/Maps';
import { comparisonTable } from './ComparisonTable';
import { createWeatherParagraph } from './CreateWeatherParagraph';

function createCityInfoTag(cityName, cityData, color) {
  return `
    <div class="city-info-tag">
      <div class="city-comparison-title">
        <p class="comparison-letter" style="background-color: ${color};">${cityName.charAt(0)}</p>
        <h2><strong>${cityName}</strong></h2>
      </div>
      <div class="city-details">
        <p>Région : <strong>${cityData.region}</strong></p>
        <p>Département : <strong>${cityData.departement} (${cityData.codeDepartement})</strong></p>
        <p>Code postal : <strong>${cityData.codePostal.toLocaleString('fr-FR')}</strong></p>
        <p>Population : <strong>${cityData.population.toLocaleString('fr-FR')} habitants </strong>
          <span style="color: ${cityData.populationEvolution >= 0 ? 'green' : 'red'}">
            ${cityData.populationEvolution >= 0 ? '+ ' : ''}${cityData.populationEvolution} %
          </span>
        </p>
      </div>
      <div class="cityscore">
        <p>CityScore : ${cityData.score} / 10</p>
      </div>
    </div>
  `;
}

export function generateComparisonHtml(cityName1, cityName2, cityData1, cityData2, color1, color2) {
  const weatherDescription = createWeatherParagraph(
    cityName1,
    cityName2,
    cityData1.matchingWeatherData,
    cityData2.matchingWeatherData
  );

  const html = `
    <div class="city-info">
      ${createCityInfoTag(cityName1, cityData1, color1)}
      ${createCityInfoTag(cityName2, cityData2, color2)}
    </div>
    <h3>Tableau de comparaison</h3>
    ${comparisonTable(cityName1, cityName2, cityData1, cityData2)}
    <h3>Températures moyennes</h3>
    <div class="city-info-container">
      <div class="chart-container">
        <canvas id="temperaturesComparison"></canvas>
      </div>
      <p class="description">${weatherDescription}</p>
    </div>
    <h3>Localisation des villes</h3>
    <div id="map2"></div>
  `;

  return html;
}

export async function compareCities(cityName1, cityName2) {
  try {
    // Load all cities and get the canonical name from the data source:
    const { getAllCities } = await import('../cities');
    const cities = await getAllCities();

    function getCanonicalCityName(rawName) {
      const normalized = rawName.trim().toLowerCase();
      const match = cities.find(city => {
        const cityNameField = (city.name || city['Libellé_x'] || '').toLowerCase();
        const slugField = (city.slug || '').toLowerCase();
        return cityNameField === normalized || slugField === normalized;
      });
      // Return the canonical name (or the original if none was found)
      return match ? (match.name || match['Libellé_x']) : rawName;
    }

    const canonicalName1 = getCanonicalCityName(cityName1);
    const canonicalName2 = getCanonicalCityName(cityName2);

    const [cityData1, cityData2] = await Promise.all([
      fetchCityData(canonicalName1),
      fetchCityData(canonicalName2)
    ]);

    const comparisonBtn = document.getElementById('comparison-btn');
    if (comparisonBtn) comparisonBtn.style.display = 'none';

    if (cityData1 && cityData2) {
      const html = generateComparisonHtml(
        cityName1,
        cityName2,
        cityData1,
        cityData2,
        '#EE82EE',
        '#32AAFF'
      );
      const cityCards = document.querySelector('.city-cards');
      if (cityCards) {
        cityCards.innerHTML = `<div class="comparison">${html}</div>`;
        
        // Initialize map and chart after the HTML is inserted
        await generateMap2(cityData1.latitude, cityData1.longitude, cityData2.latitude, cityData2.longitude);
        initializeTemperatureComparisonChart(
          cityName1,
          cityName2,
          cityData1.matchingWeatherData,
          cityData2.matchingWeatherData
        );
      }
    } else {
      console.error("Failed to retrieve data for one or both cities");
    }
  } catch (error) {
    console.error("Failed to compare cities:", error);
  }
} 