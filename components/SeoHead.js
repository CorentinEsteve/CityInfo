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
      <meta name="description" content={finalDescription} />
      
      {/* Essential OpenGraph tags */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="CityInfo" />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content="fr_FR" />
      
      {/* Twitter Card tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="fr" href={canonicalUrl} />
      
      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
    </Head>
  );
};

export default SeoHead; 