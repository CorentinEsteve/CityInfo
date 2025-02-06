import Document, { Html, Head, Main, NextScript } from 'next/document';

class MyDocument extends Document {
  render() {
    return (
      <Html lang="fr">
        <Head>
          {/* Essential meta tags */}
          <meta charSet="utf-8" />
          <meta name="robots" content="index, follow, max-image-preview:large" />
          <meta name="google" content="notranslate" />
          
          {/* Favicon */}
          <link rel="icon" href="/favicon.ico" />
          
          {/* Preconnect to critical domains */}
          <link rel="preconnect" href="https://unpkg.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://images.pexels.com" crossOrigin="anonymous" />
          
          {/* Leaflet CSS - Required for maps */}
          <link
            rel="stylesheet"
            href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
            integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
            crossOrigin=""
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument; 