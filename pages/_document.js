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
          
          {/* Preload critical fonts */}
          <link
            rel="preload"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
          
          {/* Preconnect to critical domains */}
          <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://unpkg.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://images.pexels.com" crossOrigin="anonymous" />
          
          {/* Load CSS with media queries to avoid render blocking */}
          <link
            rel="stylesheet"
            href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
            integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
            crossOrigin=""
            media="print"
            onLoad="this.media='all'"
          />
          
          <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            media="print"
            onLoad="this.media='all'"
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