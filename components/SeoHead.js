import Head from 'next/head';

const SeoHead = ({ 
  city, 
  title, 
  description, 
  canonicalUrl, 
  structuredData 
}) => {
  return (
    <Head>
      {/* Dynamic title and meta description */}
      <title>{title || `Informations sur ${city}`}</title>
      <meta
        name="description"
        content={description || `Découvrez toutes les informations et statistiques concernant ${city}.`}
      />

      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Social Sharing Metadata */}
      <meta property="og:title" content={title || `Informations sur ${city}`} />
      <meta
        property="og:description"
        content={description || `Découvrez toutes les informations et statistiques concernant ${city}.`}
      />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content="fr_FR" />
      <meta name="twitter:card" content="summary_large_image" />

      {/* Structured Data using JSON‑LD (Schema.org) */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}

      {/* Hreflang for language targeting */}
      <link rel="alternate" hrefLang="fr" href={canonicalUrl} />
    </Head>
  );
};

export default SeoHead; 