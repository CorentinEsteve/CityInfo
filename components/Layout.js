import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCompass, 
  faMagnifyingGlass,
  faArrowRight 
} from '@fortawesome/free-solid-svg-icons';
import { displayRandomCity } from '../lib/views/DisplayRandomCity';
import { displayFeaturedCities } from '../lib/views/DisplayFeaturedCities';

export default function Layout({ children }) {
  const [featuredCities, setFeaturedCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFeatured, setShowFeatured] = useState(true);

  useEffect(() => {
    async function loadFeaturedCities() {
      const cities = await displayFeaturedCities();
      setFeaturedCities(cities);
      setLoading(false);
    }
    loadFeaturedCities();

    // Hide featured cities when URL changes to a city page
    const handleRouteChange = (url) => {
      setShowFeatured(!url.includes('/city/'));
    };

    // Check initial URL
    handleRouteChange(window.location.pathname);

    // Listen for URL changes
    window.addEventListener('popstate', () => handleRouteChange(window.location.pathname));
    
    return () => {
      window.removeEventListener('popstate', () => handleRouteChange(window.location.pathname));
    };
  }, []);

  const handleExploreClick = async (e) => {
    e.preventDefault();
    await displayRandomCity();
  };

  return (
    <div className="container">
      <header className="header">
        <div className="header-content">
          <Link href="/" className="logo-link" title="Retour à l'accueil">
            <Image 
              src="/logo.png" 
              alt="Logo de CityInfo" 
              id="logo" 
              width={80} 
              height={80}
              priority={true}
            />
            <span>CityInfo</span>
          </Link>
          <nav className="navigation">
            <button onClick={handleExploreClick} className="explore-btn">
              <FontAwesomeIcon icon={faCompass} />
              Explorer
            </button>
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="hero">
          <h1>Découvrez votre prochaine ville</h1>
          <p className="subtitle">
            Explorez plus de 32 000 villes françaises avec des données détaillées sur la
            qualité de vie, la population et bien plus encore.
          </p>
          <div className="search-container">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="search-icon" />
            <input type="text" id="searchBar" placeholder="Rechercher une ville..." />
          </div>
          <div className="popular-cities">
            <Link href="/city/Paris" title="Découvrir Paris">Paris</Link>
            <Link href="/city/Lyon" title="Découvrir Lyon">Lyon</Link>
            <Link href="/city/Marseille" title="Découvrir Marseille">Marseille</Link>
            <Link href="/city/Bordeaux" title="Découvrir Bordeaux">Bordeaux</Link>
          </div>

          <div id="loader" style={{ display: 'none' }}>
            <Image src="/loader.svg" alt="Loading..." width={32} height={32} />
          </div>
          <div className="content-area">
            <div className="city-cards"></div>
            <div className="search-results"></div>
            <div className="stats">
              <div className="stat-item">
                <span className="stat-number">32K+</span>
                <span className="stat-label">Villes</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">15M+</span>
                <span className="stat-label">Données</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">13</span>
                <span className="stat-label">Régions</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">96</span>
                <span className="stat-label">Départements</span>
              </div>
            </div>
          </div>
        </div>

        {showFeatured && (
          <section className="featured-section">
            <h2>Villes les mieux notées</h2>
            <div className="featured-cities-grid">
              {loading ? (
                <div className="loading-spinner">
                  <Image src="/loader.svg" alt="Loading..." width={32} height={32} />
                </div>
              ) : (
                featuredCities.map((city, index) => (
                  <Link 
                    href={`/city/${encodeURIComponent(city.name)}`} 
                    key={index}
                    className="featured-city-card"
                    onClick={() => setShowFeatured(false)}
                  >
                    <div className="featured-city-content">
                      <div className="featured-city-info">
                        <h3>{city.name}</h3>
                        <p>{city.region}</p>
                        <p className="population">{city.population} habitants</p>
                      </div>
                      <div className="city-score">
                        <span className="score">{city.score}</span>
                        <FontAwesomeIcon icon={faArrowRight} className="arrow-icon" />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>
        )}

        {children}
      </main>
    </div>
  );
} 