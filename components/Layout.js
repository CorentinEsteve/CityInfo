import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBars, 
  faList, 
  faSearch, 
  faShuffle, 
  faArrowRight 
} from '@fortawesome/free-solid-svg-icons';
import { faStar } from '@fortawesome/free-regular-svg-icons';

export default function Layout({ children }) {
  return (
    <div className="container">
      <div className="topbar">
        <div className="header">
          <Link href="/">
            <Image src="/logo.png" alt="Logo de CityInfo" id="logo" width={32} height={32} />
            <span>CityInfo</span>
          </Link>
        </div>
        <nav className="navigation" aria-label="Primary Navigation">
          <ul>
            <li className="nav-item active" data-path="/" id="allCities">
              <Link href="/" aria-label="All Cities">
                <FontAwesomeIcon icon={faList} />Toutes les villes
              </Link>
            </li>
            <li className="nav-item" data-path="/en-vedette" id="featuredCities">
              <a href="/en-vedette" aria-label="Featured Cities">
                <FontAwesomeIcon icon={faStar} />Villes en vedette
              </a>
            </li>
            <li className="nav-item" id="randomCity" data-path="/random">
              <a href="#" aria-label="Random City">
                <FontAwesomeIcon icon={faShuffle} />Ville au hasard
              </a>
            </li>
          </ul>
        </nav>
        <div id="burger" className="burger">
          <FontAwesomeIcon icon={faBars} />
        </div>
      </div>

      <div className="main">
        <div className="main-title">
          <h1 id="title">Données des villes de France</h1>
          <div className="search-container">
            <span className="search-icon">
              <FontAwesomeIcon icon={faSearch} />
            </span>
            <input type="text" id="searchBar" placeholder="Rechercher une ville" />
          </div>
        </div>

        <button id="comparison-btn" style={{ display: 'none' }}>
          Comparer avec une autre ville <FontAwesomeIcon icon={faArrowRight} />
        </button>

        <div id="info" style={{ display: 'none' }}>
          <p>
            CityInfo est actuellement en phase bêta, mais référencie déjà plus de 32 000 villes
            partout en France !
          </p>
        </div>

        {children}
      </div>
    </div>
  );
} 