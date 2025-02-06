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
          <link
            rel="preconnect"
            href="https://images.pexels.com"
            crossOrigin="anonymous"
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