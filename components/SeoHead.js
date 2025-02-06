import Head from 'next/head';

const SeoHead = ({ 
  city, 
  title, 
  description, 
  canonicalUrl, 
  structuredData 
}) => {
  const finalTitle = title || (city ? `${city} - CityInfo | Données et Statistiques` : 'CityInfo | Données des Villes de France');
  const finalDescription = description || (city 
    ? `Découvrez les données démographiques, économiques et environnementales de ${city}. Population, emploi, éducation et plus encore.`
    : 'Explorez et comparez les statistiques détaillées de plus de 32 000 villes françaises. Données démographiques, économiques et qualité de vie.');

  return (
    <Head>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} key="description" />
      
      {/* Essential OpenGraph tags */}
      <meta property="og:type" content="website" key="og:type" />
      <meta property="og:site_name" content="CityInfo" key="og:site_name" />
      <meta property="og:title" content={finalTitle} key="og:title" />
      <meta property="og:description" content={finalDescription} key="og:description" />
      <meta property="og:url" content={canonicalUrl} key="og:url" />
      <meta property="og:locale" content="fr_FR" key="og:locale" />
      
      {/* Twitter Card tags */}
      <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
      <meta name="twitter:title" content={finalTitle} key="twitter:title" />
      <meta name="twitter:description" content={finalDescription} key="twitter:description" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} key="canonical" />
      <link rel="alternate" hrefLang="fr" href={canonicalUrl} key="alternate" />
      
      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
          key="structured-data"
        />
      )}
    </Head>
  );
};

export default SeoHead; 