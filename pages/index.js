import Head from 'next/head';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { navigateBasedOnURL, setupEventListeners, setupBurgerMenu } from '../lib/utils/navigation';
import Layout from '../components/Layout';
import { displayCities } from '../lib/views/DisplayCities';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();
  const { city } = router.query;
  const [isClient, setIsClient] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Add search functionality
    const searchBar = document.getElementById('searchBar');
    if (searchBar) {
      let debounceTimer;
      
      searchBar.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          displayCities(e.target.value);
        }, 300);
      });
    }
  }, []);

  useEffect(() => {
    if (!isClient || isInitialized) return;

    async function initialize() {
      try {
        console.log('Starting initialization');
        await new Promise(resolve => setTimeout(resolve, 100));
        
        setupEventListeners();
        setupBurgerMenu();
        const path = window.location.pathname;
        await navigateBasedOnURL(path);
        
        // Show info message on homepage
        const infoElement = document.getElementById('info');
        if (infoElement) infoElement.style.display = 'block';
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Initialization failed:', error);
      }
    }

    initialize();
  }, [isClient, isInitialized]);

  if (!isClient) return null;

  return (
    <>
      <Head>
        {city ? (
          <>
            <title>{`${city} - Données et Statistiques | CityInfo`}</title>
            <meta name="title" content={`${city} - Données et Statistiques | CityInfo`} />
            <meta
              name="description"
              content={`Découvrez les données démographiques, économiques et environnementales de ${city}. Population, emploi, éducation, transport et plus encore sur CityInfo.`}
            />
            <link rel="canonical" href={`https://cityinfo.fr/city/${encodeURIComponent(city)}`} />
          </>
        ) : (
          <>
            <title>CityInfo | Données des Villes de France</title>
            <meta name="title" content="Données des Villes de France | CityInfo" />
            <meta
              name="description"
              content="Découvrez les données démographiques, économiques et environnementales des villes de France sur CityInfo."
            />
            <meta
              name="keywords"
              content="Données démographiques, Villes de France, Population, Code postal, Densité d'habitants, Salaire moyen par ville, Répartition des âges, Utilisation des transports en commun, Criminalité, Températures annuelles par mois, Produits AOP, commune, Type de logement, Éducation, Informations, Statistiques, urbaines, Carte de France, Explorer les villes françaises, Comparaison, Meilleures villes de France, Découvrir la France"
            />
            <meta name="robots" content="index, follow" />
            <meta name="author" content="Corentin Esteve" />
            <link rel="canonical" href="https://cityinfo.fr" />
            <link rel="shortcut icon" href="/logo.ico" />
            <link rel="icon" href="/logo.png" />
            <link rel="apple-touch-icon" href="/logo.png" />
            <meta property="og:title" content="CityInfo | Données des Villes de France" />
            <meta property="og:description" content="Découvrez les données démographiques, économiques et environnementales des villes de France sur CityInfo." />
            <meta property="og:image" content="https://cityinfo.fr/og-image.jpg" />
            <meta property="og:url" content="https://cityinfo.fr" />
            <meta name="twitter:card" content="summary_large_image" />
            <html lang="fr" />
            <meta property="og:locale" content="fr_FR" />
            <link rel="alternate" hreflang="fr" href="https://cityinfo.fr" />
            <link rel="manifest" href="/manifest.json" />
            <link rel="preconnect" href="https://cdnjs.cloudflare.com" />
            <link rel="preconnect" href="https://unpkg.com" />
          </>
        )}
      </Head>

      {/* Google tag (gtag.js) */}
      <Script async src="https://www.googletagmanager.com/gtag/js?id=G-NYY9D955EY" />
      <Script id="google-analytics">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-NYY9D955EY');
        `}
      </Script>

      {/* External scripts */}
      <Script
        src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
        crossOrigin=""
      />
      <Script src="https://cdn.jsdelivr.net/npm/chart.js" />
      <Script src="https://unpkg.com/realm-web" />

      <Layout>
        <section id="main-content">
          <header className="header-main">
            <h1>Données des Villes Françaises</h1>
            <p>
              Explorez et comparez les statistiques détaillées de plus de 32 000 villes françaises pour découvrir celle qui correspond le mieux à vos attentes.
            </p>
          </header>
  
          <div id="loader" style={{ display: 'none' }}>
            <Image src="/loader.svg" alt="Loading..." width={32} height={32} />
          </div>
  
          <div className="city-cards"></div>
  
          <article className="seo-content">
            <div className="article-image">
              <Image 
                src="/map-image.png" 
                alt="Carte de France avec points représentant les villes" 
                width={800} 
                height={450}
                className="feature-image"
              />
            </div>

            <h2>Pourquoi choisir CityInfo?</h2>
            <p>
              CityInfo fournit une analyse complète – de la démographie à l'éducation, en passant par la santé et le logement – afin de vous aider à prendre des décisions éclairées.
            </p>

            <div className="article-grid">
              <div className="article-section">
                <h3>Données Démographiques</h3>
                <p>
                  Accédez aux statistiques détaillées sur la population, la répartition des âges et l'évolution démographique de chaque ville française.
                </p>
              </div>

              <div className="article-section">
                <h3>Qualité de Vie</h3>
                <p>
                  Découvrez les infrastructures de santé, les établissements scolaires et les équipements sportifs disponibles dans chaque commune.
                </p>
              </div>

              <div className="article-section">
                <h3>Économie Locale</h3>
                <p>
                  Analysez le marché de l'emploi, les salaires moyens et le dynamisme économique de chaque territoire.
                </p>
              </div>
            </div>

            <div className="methodology">
              <h3>Notre Méthodologie</h3>
              <p>
                Nos données sont issues de sources officielles comme l'INSEE et mises à jour régulièrement. Nous améliorons continuellement 
                la précision de nos analyses pour vous offrir la vue la plus pertinente possible des villes françaises.
              </p>
            </div>
          </article>
        </section>
      </Layout>
      <footer>
        <p>&copy; CityInfo.fr | Corentin Esteve 2023. Tous droits réservés. Données : Insee 2020 à 2023.</p>
      </footer> 
    </>
  );
} 