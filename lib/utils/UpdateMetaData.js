export function updateMetaData(cityName) {
  document.title = `CityInfo | Ville de ${cityName}`;
  document.querySelector('meta[name="description"]').setAttribute(
    'content',
    `Découvrez les données démographiques, économiques et environnementales de ${cityName} et des villes de France sur CityInfo.`
  );
  
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = `https://cityinfo.fr/city/${encodeURI(cityName)}`;
} 