import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Script from 'next/script';
import Layout from '../../components/Layout';
import { displaySingleCity } from '../../lib/views/DisplaySingleCity';
import { setupEventListeners, setupBurgerMenu } from '../../lib/utils/navigation';
import Image from 'next/image';

export default function CityPage() {
  const router = useRouter();
  const { cityName } = router.query;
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
        
        await displaySingleCity(decodeURIComponent(cityName));
        
        // Show comparison button on city pages
        const comparisonBtn = document.getElementById('comparison-btn');
        if (comparisonBtn) comparisonBtn.style.display = 'block';
      } catch (error) {
        console.error('Error loading city:', error);
        router.push('/');
      }
    }

    initialize();
  }, [cityName, router, isClient]);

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