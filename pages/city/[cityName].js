import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import SeoHead from '../../components/SeoHead';
import Script from 'next/script';
import Layout from '../../components/Layout';
import { displaySingleCity, generateStructuredData } from '../../lib/views/DisplaySingleCity';
import { setupEventListeners, setupBurgerMenu } from '../../lib/utils/navigation';
import Image from 'next/image';
import { getAllCities } from '../../lib/cities';

export default function CityPage({ cityData }) {
  const router = useRouter();
  const cityName = cityData.cityName;
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    
    async function initialize() {
      try {
        await new Promise(resolve => setTimeout(resolve, 100));
        setupEventListeners();
        setupBurgerMenu();
        await displaySingleCity(cityData.cityName, cityData);
        
        const comparisonBtn = document.getElementById('comparison-btn');
        if (comparisonBtn) comparisonBtn.style.display = 'block';
      } catch (error) {
        console.error('Error loading city:', error);
        router.push('/');
      }
    }

    initialize();
  }, [isClient, cityData, router]);

  const seoData = {
    city: cityData.cityName,
    title: `${cityData.cityName} - Statistiques et Données | CityInfo`,
    description: `Découvrez ${cityData.cityName} : population ${cityData.population.toLocaleString()} habitants, emploi ${cityData.emploiScore}/10, transport ${cityData.transportScore}/10. Statistiques complètes et actualisées.`,
    canonicalUrl: `https://cityinfo.fr/city/${encodeURIComponent(cityData.cityName)}`,
    structuredData: {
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
      "population": cityData.population,
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": cityData.latitude,
        "longitude": cityData.longitude
      }
    },
    image: `https://cityinfo.fr/api/city-image/${encodeURIComponent(cityData.cityName)}`
  };

  return (
    <>
      <SeoHead {...seoData} />

      <Layout>
        <section id="city-details">
          <header>
            <h1>Données et Statistiques pour {cityName}</h1>
            <p>
              Découvrez en détails les informations essentielles sur {cityName}, incluant la démographie, l'économie, l'éducation et bien d'autres aspects fondamentaux.
            </p>
          </header>
  
          <div id="loader" style={{ display: 'none' }}>
            <Image src="/loader.svg" alt="Loading..." width={32} height={32} />
          </div>
  
          <div className="city-cards"></div>
  
          <article>
            <h2>À propos de {cityName}</h2>
            <p>
              Découvrez les atouts et caractéristiques de {cityName} à travers nos analyses détaillées.
            </p>

            <div className="article-grid">
              <div className="article-section">
                <h3>Dynamisme</h3>
                <p>
                  {cityData.populationEvolution > 2 
                    ? `${cityName} est en forte croissance démographique (+${cityData.populationEvolution}%).`
                    : cityData.populationEvolution > 0
                    ? `La population de ${cityName} est en légère augmentation.`
                    : `${cityName} connaît une baisse démographique.`
                  }
                  {' '}
                  {cityData.partMoins25 > 35
                    ? "C'est une ville particulièrement jeune"
                    : cityData.partMoins25 > 25
                    ? "La population est relativement jeune"
                    : "La population est plutôt âgée"
                  }, avec un taux d'activité {
                    cityData.tauxActivite > 75 ? "très élevé" :
                    cityData.tauxActivite > 65 ? "dans la moyenne" : "modéré"
                  }.
                </p>
              </div>

              <div className="article-section">
                <h3>Emploi et Formation</h3>
                <p>
                  Le niveau de formation est {
                    cityData.partBac2 + cityData.partBac3Bac4 + cityData.partBac5Plus > 45
                    ? "très élevé" :
                    cityData.partBac2 + cityData.partBac3Bac4 + cityData.partBac5Plus > 30
                    ? "supérieur à la moyenne" :
                    "dans la moyenne nationale"
                  }. Les salaires sont {
                    cityData.salaireMoyen > 18 ? "nettement supérieurs" :
                    cityData.salaireMoyen > 15 ? "légèrement supérieurs" :
                    "proches"
                  } à la moyenne nationale
                  {cityData.tauxChomage < 8 
                    ? ", avec un faible taux de chômage." 
                    : "."}
                </p>
              </div>

              <div className="article-section">
                <h3>Cadre de Vie</h3>
                <p>
                  {cityData.logementMaison > 75
                    ? "Ville très résidentielle, principalement composée de maisons"
                    : cityData.logementMaison > 50
                    ? "Ville à dominante résidentielle"
                    : "Environnement urbain mixte"
                  }. {
                    cityData.partActifTransport > 25
                    ? "Excellente desserte en transports en commun"
                    : cityData.partActifTransport > 15
                    ? "Bonne desserte en transports en commun"
                    : "Les déplacements se font principalement en voiture"
                  }
                  {cityData.logementSurOccupation > 15 
                    ? ", avec une forte pression immobilière." 
                    : "."}
                </p>
              </div>
            </div>
          </article>
        </section>
      </Layout>

      {isClient && (
        <>
          <Script
            src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
            integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
            crossOrigin=""
            strategy="lazyOnload"
          />
          <Script src="https://cdn.jsdelivr.net/npm/chart.js" strategy="lazyOnload" />
          <Script src="https://unpkg.com/realm-web" strategy="lazyOnload" />
        </>
      )}
    </>
  );
}

// -------------------------
// Add SSG support:
// -------------------------

export async function getStaticPaths() {
  return {
    paths: [],
    fallback: 'blocking'
  };
}

export async function getStaticProps({ params }) {
  const debugLog = (type, message, data = '') => {
    const prefix = '[City Page getStaticProps]';
    if (type === 'error') {
      console.error(`${prefix} ❌ ${message}`, data);
    } else if (type === 'warn') {
      console.warn(`${prefix} ⚠️ ${message}`, data);
    } else {
      console.log(`${prefix} ℹ️ ${message}`, data);
    }
  };

  try {
    // 1. Get and normalize the requested city name
    const rawCityName = decodeURIComponent(params.cityName).trim();
    debugLog('info', 'Processing request for city:', rawCityName);

    // 2. Import required functions
    const { fetchCityData } = await import('../../lib/utils/FetchCityData');
    const { getAllCities } = await import('../../lib/cities');
    
    // 3. Try to find the canonical city name
    let cityData = null;
    const normalizedRequestedCity = rawCityName.toLowerCase();
    
    try {
      // Get all cities and normalize their names
      const cities = await getAllCities();
      debugLog('info', 'Fetched available cities count:', cities.length);

      // Look for a match in the cities list
      const matchedCity = cities.find(city => {
        const normalizedName = (city.name || city['Libellé_x'] || '').trim().toLowerCase();
        const normalizedSlug = (city.slug || '').trim().toLowerCase();
        return normalizedName === normalizedRequestedCity || 
               normalizedSlug === normalizedRequestedCity;
      });

      if (matchedCity) {
        const canonicalName = (matchedCity.name || matchedCity['Libellé_x']).trim();
        debugLog('info', 'Found canonical name:', canonicalName);
        cityData = await fetchCityData(canonicalName);
      } else {
        debugLog('warn', 'No exact match found in cities list for:', rawCityName);
      }
    } catch (listError) {
      debugLog('error', 'Error while searching cities list:', listError);
    }

    // 4. If no match found, try direct fetch with raw name
    if (!cityData) {
      debugLog('info', 'Attempting direct fetch with:', rawCityName);
      cityData = await fetchCityData(rawCityName);
    }

    // 5. Handle the result
    if (!cityData) {
      debugLog('error', 'No data found for city:', rawCityName);
      return { notFound: true };
    }

    debugLog('info', 'Successfully fetched data for:', cityData.cityName || rawCityName);
    
    return {
      props: { 
        cityData,
        // Add metadata about the build
        _debug: {
          requestedName: rawCityName,
          resolvedName: cityData.cityName,
          timestamp: new Date().toISOString()
        }
      },
      revalidate: 3600 // Revalidate every hour
    };

  } catch (error) {
    debugLog('error', 'Fatal error in getStaticProps:', error);
    return { notFound: true };
  }
} 