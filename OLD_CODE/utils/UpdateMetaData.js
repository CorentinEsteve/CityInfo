export function updateMetaData(cityName) {
    // Update the title tag
    document.title = `CityInfo | Ville de ${cityName}`;

    // Find the meta description tag and update its content attribute
    document.querySelector('meta[name="description"]').setAttribute(
        'content',
        `Découvrez les données démographiques, économiques et environnementales de ${cityName} et des villes de France sur CityInfo.`
    );
    
    // Find the canonical link tag and update its href attribute
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
        // If the canonical link is not found in the head, create a new one
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = `https://cityinfo.fr/city/${encodeURI(cityName)}`;
}