import Head from 'next/head';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome } from '@fortawesome/free-solid-svg-icons';

export default function Custom404() {
  return (
    <>
      <Head>
        <title>Page non trouvée | CityInfo</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="error-page">
        <div className="error-content">
          <h1>404</h1>
          <h2>Page non trouvée</h2>
          <p>Désolé, la page que vous recherchez n&apos;existe pas.</p>
          <Link href="/" className="home-button">
            <FontAwesomeIcon icon={faHome} />
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>

      <style jsx>{`
        .error-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
          background: linear-gradient(-45deg, #1e2363, #263171, #384d8c, #415b9a, #294590, #0d2075);
          background-size: 400% 400%;
          animation: gradient 15s ease infinite;
        }

        .error-content {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 3rem;
          max-width: 500px;
          width: 100%;
          transition: transform 0.3s ease;
        }

        .error-content:hover {
          transform: translateY(-5px);
        }

        h1 {
          font-size: 6rem;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.95);
          margin: 0 0 1rem 0;
          line-height: 1;
        }

        h2 {
          font-size: 2rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.95);
          margin: 0 0 1.5rem 0;
        }

        p {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.8);
          margin: 0 0 2rem 0;
          line-height: 1.6;
        }

        .home-button {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.15);
          color: white;
          border-radius: 20px;
          font-weight: 500;
          transition: all 0.2s ease;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .home-button:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateY(-1px);
        }

        @media (max-width: 768px) {
          .error-content {
            padding: 2rem;
          }

          h1 {
            font-size: 4rem;
          }

          h2 {
            font-size: 1.5rem;
          }

          p {
            font-size: 1rem;
          }
        }

        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </>
  );
} 