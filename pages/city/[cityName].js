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

  useEffect(() => {
    // Log initial render
    console.log('CityPage mounted with data:', {
      cityName: cityData.cityName,
      hasRequiredFields: {
        population: !!cityData.population,
        region: !!cityData.region,
        weatherData: !!cityData.matchingWeatherData,
        coordinates: !!(cityData.latitude && cityData.longitude)
      }
    });
  }, [cityData]);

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
            <div className="city-hero-image" style={{ maxWidth: '400px', margin: '1rem auto' }}>
              <Image
                src="/map-image.png"
                alt={`Photo de ${cityData.cityName}`}
                width={400}
                height={200}
                priority
                className="city-cover-image"
                sizes="(max-width: 768px) 100vw, 400px"
                style={{ width: '100%', height: 'auto' }}
              />
            </div>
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
  // Pre-generate paths for major cities to avoid 404s
  const majorCities = [
    'Paris',
    'Lyon',
    'Marseille',
    'Toulouse',
    'Nice',
    'Nantes',
    'Bordeaux',
    'Lille',
    'Rennes',
    'Strasbourg'
  ];

  // Try to get the cities from the API
  try {
    const { getAllCities } = await import('../../lib/cities');
    const cities = await getAllCities();
    
    if (cities && cities.length > 0) {
      // Use the API data if available
      const paths = cities.map(city => ({
        params: { cityName: city.name || city['Libellé_x'] }
      }));
      return { paths, fallback: 'blocking' };
    }
  } catch (error) {
    console.error('Error getting static paths:', error);
  }

  // Fallback to major cities if API fails
  const paths = majorCities.map(city => ({
    params: { cityName: city }
  }));

  return {
    paths,
    fallback: 'blocking'
  };
}

export async function getStaticProps({ params }) {
  try {
    // Log initial request
    console.log('=== getStaticProps Start ===');
    console.log('Raw cityName param:', params.cityName);
    
    const rawCityName = decodeURIComponent(params.cityName).trim();
    console.log('Decoded and trimmed cityName:', rawCityName);
    
    const { fetchCityData } = await import('../../lib/utils/FetchCityData');
    let cityData = null;

    // First, try to get the canonical name using getAllCities.
    try {
      console.log('Attempting to get canonical name from getAllCities...');
      const { getAllCities } = await import('../../lib/cities');
      const cities = await getAllCities();
      console.log('Total cities loaded:', cities.length);
      
      const normalizedQuery = rawCityName.toLowerCase();
      console.log('Normalized query:', normalizedQuery);
      
      const matchedCity = cities.find(city => {
        const cityNameField = (city.name || city['Libellé_x'] || '').toLowerCase();
        const slugField = (city.slug || '').toLowerCase();
        // Log potential matches for debugging
        if (cityNameField.includes(normalizedQuery) || slugField.includes(normalizedQuery)) {
          console.log('Potential match found:', {
            searchedName: normalizedQuery,
            cityNameField,
            slugField,
            originalName: city.name || city['Libellé_x']
          });
        }
        return cityNameField === normalizedQuery || slugField === normalizedQuery;
      });

      if (matchedCity) {
        const canonicalName = matchedCity.name || matchedCity['Libellé_x'];
        console.log('Found canonical name:', canonicalName);
        cityData = await fetchCityData(canonicalName);
        console.log('Successfully fetched city data with canonical name');
      } else {
        console.log('No match found in getAllCities');
      }
    } catch (err) {
      console.error('Error in getAllCities lookup:', {
        error: err.message,
        stack: err.stack,
        cityName: rawCityName
      });
    }

    // If not found via getAllCities, fallback to querying with the raw city name.
    if (!cityData) {
      console.log('Falling back to direct fetchCityData with:', rawCityName);
      cityData = await fetchCityData(rawCityName);
      if (cityData) {
        console.log('Successfully fetched city data with raw name');
      } else {
        console.log('Failed to fetch city data with raw name');
      }
    }

    if (!cityData) {
      console.log('=== getStaticProps End: No city data found ===');
      return { notFound: true };
    }

    // Log successful completion
    console.log('=== getStaticProps End: Success ===');
    console.log('City data summary:', {
      name: cityData.cityName,
      population: cityData.population,
      region: cityData.region,
      hasWeatherData: !!cityData.matchingWeatherData
    });

    return {
      props: { cityData },
      revalidate: 60
    };
  } catch (error) {
    console.error('=== getStaticProps Error ===', {
      cityName: params.cityName,
      errorMessage: error.message,
      errorStack: error.stack,
      errorType: error.constructor.name
    });
    return { notFound: true };
  }
} 