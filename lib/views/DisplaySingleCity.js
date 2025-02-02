import { initializeTemperatureChart, temperatureMediansNationalLast5Years } from '../integration/Charts';
import { fetchCityData } from '../utils/FetchCityData';
import { displayCities } from './DisplayCities';
import { generateMap } from '../integration/Maps';  // Ensure you create/migrate this file
import { infoCard } from '../components/InfoCard';
import { moyennes } from '../utils/Moyennes';
import { fetchCityImageFromPexels } from '../utils/fetchCityImageFromPexels';
import { calculateDistanceByCar } from '../utils/calculateDistanceByCar';  // Ensure this file exists/migrated
import { fetchBusinesses } from '../utils/fetchBusinesses';
import { compareCities } from '../components/CompareCities';  // Add this import at the top

function generateStructuredData(cityData) {
  return {
    "@context": "https://schema.org",
    "@type": "City",
    "name": cityData.cityName,
    "url": `https://cityinfo.fr/city/${encodeURIComponent(cityData.cityName)}`,
    "description": `Découvrez les données démographiques, économiques et environnementales de ${cityData.cityName}`,
    "containedInPlace": {
      "@type": "AdministrativeArea",
      "name": cityData.region,
      "containedInPlace": {
        "@type": "Country",
        "name": "France"
      }
    },
    "population": {
      "@type": "QuantitativeValue",
      "value": cityData.population,
      "unitText": "habitants"
    },
    "postalCode": cityData.codePostal,
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": cityData.latitude,
      "longitude": cityData.longitude
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "item": {
              "@id": "https://cityinfo.fr",
              "name": "Accueil"
            }
          },
          {
            "@type": "ListItem",
            "position": 2,
            "item": {
              "@id": `https://cityinfo.fr/city/${encodeURIComponent(cityData.cityName)}`,
              "name": cityData.cityName
            }
          }
        ]
      }
    },
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Score de transport",
        "value": cityData.transportScore
      },
      {
        "@type": "PropertyValue",
        "name": "Score d'emploi",
        "value": cityData.emploiScore
      },
      {
        "@type": "PropertyValue",
        "name": "Score d'éducation",
        "value": cityData.educationScore
      }
    ]
  };
}

async function fetchInitialCities() {
  try {
    const response = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm='
    );
    const cities = await response.json();
    return cities.slice(0, 10); // Return only first 10 cities
  } catch (error) {
    console.error('Error fetching initial cities:', error);
    return [];
  }
}

export async function displaySingleCity(cityLabel, preFetchedCityData = null) {
  // Wait for DOM to be ready
  await new Promise(resolve => setTimeout(resolve, 0));
  
  // Check if this is a comparison view
  const urlParams = new URLSearchParams(window.location.search);
  const compareWithCity = urlParams.get('compare');
  
  if (compareWithCity) {
    try {
      await compareCities(cityLabel, compareWithCity);
      return;
    } catch (error) {
      console.error('Failed to load comparison:', error);
      // If comparison fails, fall back to single city view
    }
  }

  const cityContainer = document.querySelector('.city-cards');
  if (!cityContainer) {
    console.error('City container not found');
    return;
  }

  const pexelsApiKey = 'DUBSiInsQFXMUJSC8Xbx9kQGhbHnNSq7SWjVgjNRvvjUTQzmGhZhUTjy';

  try {
    const loader = document.getElementById('loader');
    const comparisonBtn = document.getElementById('comparison-btn');
    const info = document.getElementById('info');

    if (loader) loader.style.display = 'flex';
    if (comparisonBtn) comparisonBtn.style.display = 'block';
    if (info) info.style.display = 'none';

    // Use preFetchedCityData if available; otherwise, fetch from API.
    const cityData = preFetchedCityData || await fetchCityData(cityLabel);
    const destinationCoordinates = `${cityData.latitude},${cityData.longitude}`;
    const distanceData = await calculateDistanceByCar(destinationCoordinates);

    const imageUrl = await fetchCityImageFromPexels(cityLabel, pexelsApiKey);

    const durationInMinutes = Math.round(distanceData.duration / 60);
    let durationText = '';
    if (durationInMinutes < 60) {
      durationText = `${durationInMinutes} minutes`;
    } else {
      const hours = Math.floor(durationInMinutes / 60);
      const minutes = durationInMinutes % 60;
      durationText = `${hours} h ${minutes} min`;
    }

    const html = `
      <div class="city-container">
        <div class="city-header-flex">
          <h2 class="city-name">${cityLabel}</h2>
          <button id="compare-cities-btn" class="compare-btn">
            <i class="fas fa-plus"></i>
            Comparer avec une autre ville
          </button>
        </div>
        <div class="city-image">
          <img src="${imageUrl}" alt="Image de ${cityLabel}">
        </div>
        <div class="city-info">
          <div class="city-info-tag">
            <h3 style="margin-top: 0;">Région : <strong>${cityData.region}</strong></h3>
            <h3>Département : <strong>${cityData.departement} (${cityData.codeDepartement})</strong></h3>
            <h3>Code postal : <strong>${cityData.codePostal.toLocaleString('fr-FR')}</strong></h3>
            <h3>Population : <strong>${cityData.population.toLocaleString('fr-FR')} habitants </strong>
              <span style="color: ${cityData.populationEvolution >= 0 ? 'green' : 'red'}">${cityData.populationEvolution >= 0 ? '+ ' : ''}${cityData.populationEvolution} %</span>
            </h3>
            <h3>Distance depuis Paris : <strong>${Math.round(distanceData.distance / 1000)} km</strong></h3>
            <h3>Temps de trajet en voiture : <strong>${durationText}</strong></h3>
            <div class="cityscore">
              <p>CityScore : ${cityData.score} / 10</p>
            </div>
          </div>
          <div id="map"></div>
        </div>
      </div>

      <div class="category-title">
        <h3>Transports</h3>
        <p>${cityData.transportScore} / 10</p>
      </div>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#transports">Moyens de transport utilisés</h3>
        </div>
        <div id="transports" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              ${infoCard(cityData.partActifVelo, moyennes.partActifVelo, '🚲', cityData.partActifVelo, '%', 'Actifs utilisant le vélo pour aller travailler')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partActifTransport, moyennes.partActifTransport, '🚆', cityData.partActifTransport, '%', 'Actifs utilisant les transports en commun pour aller travailler')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partActifVoiture, moyennes.partActifVoiture, '🚗', cityData.partActifVoiture, '%', 'Actifs utilisant la voiture pour aller travailler')}
            </div>
          </div>
        </div>
      </div>

      <div class="category-title">
        <h3>Emplois et salaires</h3>
        <p>${cityData.emploiScore} / 10</p>
      </div>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#salaires">Salaires</h3>
          <h3 class="tab" data-tab-target="#emploi">Emploi</h3>
        </div>
        <div id="salaires" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              ${infoCard(cityData.salaireMoyen, moyennes.salaireMoyen, '💶', cityData.salaireMoyen, '€', 'Salaire horaire moyen')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.salaireMoyenFemme, moyennes.salaireMoyenFemme, '👩', cityData.salaireMoyenFemme, '€', 'Salaire horaire moyen des femmes')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.salaireMoyenHomme, moyennes.salaireMoyenHomme, '👨', cityData.salaireMoyenHomme, '€', 'Salaire horaire moyen des hommes')}
            </div>
          </div>
        </div>

        <div id="emploi" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              ${infoCard(cityData.tauxActivite, moyennes.tauxActivite, '💼', cityData.tauxActivite, '%', 'Taux d\'activité')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.tauxChomage, moyennes.tauxChomage, '🔎', cityData.tauxChomage, '%', 'Taux de chômage')}
            </div>
          </div>
        </div>
      </div>

      <div class="category-title">
        <h3>Dynamisme</h3>
        <p>${cityData.ageScore} / 10</p>
      </div>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#age-rep">Répartition des âges</h3>
        </div>
        <div id="age-rep" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              ${infoCard(cityData.partMoins15, moyennes.partMoins15, '', cityData.partMoins15, '%', 'Part des moins de 15 ans')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partMoins25, moyennes.partMoins25, '', (cityData.partMoins25 - cityData.partMoins15).toFixed(1), '%', 'Part des 15 - 25 ans')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.part25a64, moyennes.part25a64, '', cityData.part25a64, '%', 'Part des 25 - 64 ans')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partPlus65, moyennes.partPlus65, '', cityData.partPlus65, '%', 'Part des plus de 65 ans')}
            </div>
          </div>
        </div>
      </div>

      <div class="category-title">
        <h3>Éducation</h3>
        <p>${cityData.educationScore} / 10</p>
      </div>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#education">Éducation de la population</h3>
          <h3 class="tab" data-tab-target="#infra-education">Infrastructures</h3>
        </div>
        <div id="education" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              ${infoCard(cityData.partSansDiplome, moyennes.partSansDiplome, '👨‍💼', cityData.partSansDiplome, '%', 'Sans diplôme')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partBepcBrevet, moyennes.partBepcBrevet, '📃', cityData.partBepcBrevet, '%', 'Brevet des collèges')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partCapBep, moyennes.partCapBep, '📃', cityData.partCapBep, '%', 'CAP, BEP ou équivalent')}
            </div>
            <div class="break"></div>
            <div class="info-card">
              ${infoCard(cityData.partBac, moyennes.partBac, '🎓', cityData.partBac, '%', 'BAC')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partBac2, moyennes.partBac2, '🎓', cityData.partBac2, '%', 'BAC+2')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partBac3Bac4, moyennes.partBac3Bac4, '🎓', cityData.partBac3Bac4, '%', 'BAC+3 ou BAC+4')}
            </div>
            <div class="info-card">
              ${infoCard(cityData.partBac5Plus, moyennes.partBac5Plus, '🎓', cityData.partBac5Plus, '%', 'BAC+5 et plus')}
            </div>
          </div>
        </div>
        <div id="infra-education" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              <p class="number">${cityData.creche}</p>
              <p>Crêches</p>
            </div>
            <div class="info-card">
              <p class="number">${cityData.college}</p>
              <p>Collèges</p>
            </div>
            <div class="info-card">
              <p class="number">${cityData.lycee}</p>
              <p>Lycées</p>
            </div>
          </div>
        </div>
      </div>

      <h3>Logement</h3>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#hab-type">Type d'habitation</h3>
          <h3 class="tab" data-tab-target="#residence-principale">Résidence principale</h3>
          <h3 class="tab" data-tab-target="#occupation">Occupation</h3>
          <h3 class="tab" data-tab-target="#pop-density">Densité de population</h3>
        </div>
        <div id="hab-type" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">🏠</div>
              <p class="number">${cityData.logementMaison} %</p>
              <p>Maisons</p>
            </div>
            <div class="info-card">
              <div class="emoji">🏢</div>
              <p class="number">${cityData.logementAppartement} %</p>
              <p>Appartements</p>
            </div>
          </div>
        </div>
        <div id="residence-principale" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">🏠</div>
              <p class="number">${cityData.logementResidencePrincipale} %</p>
              <p>Résidences principales</p>
            </div>
            <div class="info-card">
              <div class="emoji">⛱️</div>
              <p class="number">${cityData.logementResidenceSecondaire} %</p>
              <p>Résidences secondaires</p>
            </div>
          </div>
        </div>
        <div id="occupation" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">⛱️</div>
              <p class="number">${cityData.logementSurOccupation} %</p>
              <p>Logements sur-occupés</p>
            </div>
            <div class="info-card">
              <div class="emoji">🏠</div>
              <p class="number">${cityData.logementVacant} %</p>
              <p>Logements vacants</p>
            </div>
          </div>
        </div>
        <div id="pop-density" class="tab-content hidden">
          <div class="population-density" style="margin-bottom: .5rem;">
            <div class="first-city">
              <p>${cityData.cityName}</p>
              <div class="percentage"></div>
              <p>${cityData.populationDensity.toLocaleString('fr-FR')} hab/km²</p>
            </div>
          </div>
        </div>
      </div>

      <h3>Températures moyennes</h3>

      <div class="chart-container">
        <canvas id="temperatures"></canvas>
      </div>

      <h3>Tourisme & culture</h3>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#infra-tourisme">Infrastructures touristiques</h3>
          <h3 class="tab" data-tab-target="#museum">Musées</h3>
          <h3 class="tab" data-tab-target="#aop">Produits AOP</h3>
        </div>
        <div id="infra-tourisme" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">🏨</div>
              <p class="number">${cityData.hotels}</p>
              <p>Hôtels</p>
            </div>
            <div class="info-card">
              <div class="emoji">🏨</div>
              <p class="number">${cityData.hotelRooms}</p>
              <p>Chambres d'hôtel</p>
            </div>
            <div class="info-card">
              <div class="emoji">🏕️</div>
              <p class="number">${cityData.campings}</p>
              <p>Terrains de camping</p>
            </div>
          </div>
        </div>
        <div id="museum" class="tab-content hidden">
          <div id="museums" class="business-container"></div>
        </div>
        <div id="aop" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              <p>${cityData.ProduitsAop}</p>
            </div>
          </div>
        </div>
      </div>

      <h3>Santé</h3>

      <div class="city-info-container">
        <div class="tabs">
          <h3 class="tab active" data-tab-target="#specialistes">Spécialistes</h3>
          <h3 class="tab" data-tab-target="#infra-sante">Infrastructures</h3>
        </div>
        <div id="specialistes" class="tab-content">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">🩺</div>
              <p class="number">${cityData.doctor}</p>
              <p>Médecins généralistes</p>
            </div>
            <div class="info-card">
              <div class="emoji">💉</div>
              <p class="number">${cityData.nurse}</p>
              <p>Infirmiers</p>
            </div>
            <div class="info-card">
              <div class="emoji">🦷</div>
              <p class="number">${cityData.dentist}</p>
              <p>Chirurgiens-dentistes</p>
            </div>
            <div class="info-card">
              <div class="emoji">🧑‍⚕️</div>
              <p class="number">${cityData.masseur}</p>
              <p>Masseurs-kinésithérapeutes</p>
            </div>
          </div>
        </div>
        <div id="infra-sante" class="tab-content hidden">
          <div class="info-cards">
            <div class="info-card">
              <div class="emoji">💊</div>
              <p class="number">${cityData.pharmacy}</p>
              <p>Pharmacies</p>
            </div>
            <div class="info-card">
              <div class="emoji">🏥</div>
              <p class="number">${cityData.emergency}</p>
              <p>Services d'urgence</p>
            </div>
          </div>
        </div>
      </div>
    `;

    cityContainer.innerHTML = html;
    
    if (cityData.latitude && cityData.longitude) {
      setTimeout(() => {
        try {
          generateMap(parseFloat(cityData.latitude), parseFloat(cityData.longitude));
        } catch (error) {
          console.error('Error generating map:', error);
        }
      }, 100);
    }
    setTimeout(() => initializeTemperatureChart(cityData.matchingWeatherData, temperatureMediansNationalLast5Years), 100);
    await fetchBusinesses(destinationCoordinates, "5000", "museum");

    // Add event listener for comparison
    const compareBtn = document.getElementById('compare-cities-btn');
    if (compareBtn) {
      compareBtn.addEventListener('click', async () => {
        // Show comparison popup
        const popup = document.createElement('div');
        popup.className = 'popup';
        popup.innerHTML = `
          <div class="popup-content">
            <h3>Comparer avec une autre ville</h3>
            <input type="text" id="comparison-search" placeholder="Rechercher une ville...">
            <div id="comparison-results"></div>
            <button class="popup-close">Fermer</button>
          </div>
        `;
        document.body.appendChild(popup);

        // Add click outside handler
        popup.addEventListener('click', (e) => {
          // Check if the click was outside the popup content
          if (e.target === popup) {
            popup.remove();
          }
        });

        // Add close button functionality
        const closeBtn = popup.querySelector('.popup-close');
        closeBtn.addEventListener('click', () => popup.remove());

        // Add search functionality
        const searchInput = popup.querySelector('#comparison-search');
        const resultsDiv = popup.querySelector('#comparison-results');

        // Show initial cities
        const initialCities = await fetchInitialCities();
        resultsDiv.innerHTML = initialCities
          .filter(city => city['Libellé_x'].toLowerCase() !== cityLabel.toLowerCase())
          .map(city => `
            <div class="comparison-city" data-city="${city['Libellé_x']}">
              <div class="city-info-row">
                <span class="city-name">${city['Libellé_x']}</span>
                <span class="city-population">${city.Population.toLocaleString('fr-FR')} hab.</span>
              </div>
            </div>
          `).join('');

        // Add click handlers for initial cities
        resultsDiv.querySelectorAll('.comparison-city').forEach(div => {
          div.addEventListener('click', async () => {
            const selectedCity = div.dataset.city;
            popup.remove();
            
            const loader = document.getElementById('loader');
            const cityCards = document.querySelector('.city-cards');
            
            if (loader) loader.style.display = 'flex';
            if (cityCards) cityCards.style.display = 'none';
            
            try {
              // Update URL with comparison parameter
              const newUrl = `${window.location.pathname}?compare=${encodeURIComponent(selectedCity)}`;
              window.history.pushState({ path: newUrl }, '', newUrl);
              
              await compareCities(cityLabel, selectedCity);
            } catch (error) {
              console.error("An error occurred while comparing cities:", error);
            } finally {
              if (loader) loader.style.display = 'none';
              if (cityCards) cityCards.style.display = 'block';
            }
          });
        });

        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            // Fetch and display cities for comparison
            fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=${e.target.value}`)
              .then(response => response.json())
              .then(cities => {
                resultsDiv.innerHTML = cities
                  .filter(city => city['Libellé_x'].toLowerCase() !== cityLabel.toLowerCase())
                  .map(city => `
                    <div class="comparison-city" data-city="${city['Libellé_x']}">
                      <div class="city-info-row">
                        <span class="city-name">${city['Libellé_x']}</span>
                        <span class="city-population">${city.Population.toLocaleString('fr-FR')} hab.</span>
                      </div>
                    </div>
                  `).join('');

                // Add click handlers for city selection
                resultsDiv.querySelectorAll('.comparison-city').forEach(div => {
                  div.addEventListener('click', async () => {
                    const selectedCity = div.dataset.city;
                    popup.remove();
                    
                    const loader = document.getElementById('loader');
                    const cityCards = document.querySelector('.city-cards');
                    
                    if (loader) loader.style.display = 'flex';
                    if (cityCards) cityCards.style.display = 'none';
                    
                    try {
                      // Update URL with comparison parameter
                      const newUrl = `${window.location.pathname}?compare=${encodeURIComponent(selectedCity)}`;
                      window.history.pushState({ path: newUrl }, '', newUrl);
                      
                      await compareCities(cityLabel, selectedCity);
                    } catch (error) {
                      console.error("An error occurred while comparing cities:", error);
                    } finally {
                      if (loader) loader.style.display = 'none';
                      if (cityCards) cityCards.style.display = 'block';
                    }
                  });
                });
              });
          }, 300);
        });
      });
    }

    const structuredDataScript = document.createElement('script');
    structuredDataScript.type = 'application/ld+json';
    structuredDataScript.text = JSON.stringify(generateStructuredData(cityData));
    document.head.appendChild(structuredDataScript);

  } catch (error) {
    console.error('An error occurred:', error);
    if (typeof displayCities === 'function') {
      displayCities('');
    }
  } finally {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
  }
} 