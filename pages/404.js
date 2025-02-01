import Head from 'next/head';
import Link from 'next/link';

export default function Custom404() {
  return (
    <>
      <Head>
        <title>Page non trouvée | CityInfo</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="error-page">
        <h1>Page non trouvée</h1>
        <p>Désolé, la page que vous recherchez n&apos;existe pas.</p>
        <Link href="/">
          Retour à l&apos;accueil
        </Link>
      </div>
    </>
  );
} 