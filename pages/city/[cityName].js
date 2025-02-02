import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Script from 'next/script';
import Layout from '../../components/Layout';
import { displaySingleCity } from '../../lib/views/DisplaySingleCity';
import { setupEventListeners, setupBurgerMenu } from '../../lib/utils/navigation';
import Image from 'next/image';

export default function CityPage({ cityData }) {
  const router = useRouter();
  // Get city name from pre-fetched data rather than router query
  const cityName = cityData.cityName;
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !cityName) return;

    async function initialize() {
      try {
        await new Promise(resolve => setTimeout(resolve, 100));

        setupEventListeners();
        setupBurgerMenu();

        // Pass the pre-fetched data to avoid fetching it again:
        await displaySingleCity(cityName, cityData);

        // Show comparison button on city pages
        const comparisonBtn = document.getElementById('comparison-btn');
        if (comparisonBtn) comparisonBtn.style.display = 'block';
      } catch (error) {
        console.error('Error loading city:', error);
        router.push('/');
      }
    }

    initialize();
  }, [cityName, router, isClient, cityData]);

  if (!isClient) return null;

  return (
    <>
      <Head>
        <title>CityInfo | Ville de {cityName || ''}</title>
        <meta
          name="description"
          content={`Découvrez les données démographiques, économiques et environnementales de ${cityName || ''} sur CityInfo.`}
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          integrity="sha512-p0aQJ/5w1kZsRygXLcG+39xWQVnx/KzaccTVB6qmF+hXZlLvyjhzr3wHVKvn0xgmUGSbnaY76a0Od2gfaFUgVw=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </Head>

      {/* External scripts */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin=""
      />
      <Script
        src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
        crossOrigin=""
      />
      <Script src="https://cdn.jsdelivr.net/npm/chart.js" />
      <Script src="https://unpkg.com/realm-web" />

      <Layout>
        <div id="loader" style={{ display: 'none' }}>
          <Image src="/loader.svg" alt="Loading..." width={32} height={32} />
        </div>
        <div className="city-cards"></div>
      </Layout>
    </>
  );
}

// -------------------------
// Add SSG support:
// -------------------------

export async function getStaticPaths() {
  try {
    const res = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm='
    );
    const cities = await res.json();
    
    // Create paths for all cities, not just the first 5
    const paths = cities.map(city => ({
      params: { cityName: encodeURIComponent(city['Libellé_x']) }
    }));

    return {
      paths,
      // Use blocking to generate pages on-demand
      fallback: 'blocking'
    };
  } catch (error) {
    console.error('Error in getStaticPaths:', error);
    return { paths: [], fallback: 'blocking' };
  }
}

export async function getStaticProps({ params }) {
  try {
    const cityName = decodeURIComponent(params.cityName);
    const { fetchCityData } = await import('../../lib/utils/FetchCityData');
    const cityData = await fetchCityData(cityName);
    
    if (!cityData) {
      return { notFound: true };
    }

    return {
      props: { cityData },
      // Revalidate every hour
      revalidate: 3600
    };
  } catch (error) {
    console.error('Error in getStaticProps:', error);
    return { notFound: true };
  }
} 