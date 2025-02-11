import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCompass, 
  faMagnifyingGlass 
} from '@fortawesome/free-solid-svg-icons';
import { displayRandomCity } from '../lib/views/DisplayRandomCity';

export default function Layout({ children }) {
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

        {children}
      </main>
    </div>
  );
} 