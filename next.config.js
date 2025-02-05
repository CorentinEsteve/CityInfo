const withSitemap = require('next-sitemap')({
  siteUrl: 'https://cityinfo.fr',
  generateRobotsTxt: true,
  changefreq: 'daily',
  priority: 0.7
});

module.exports = withSitemap({
  eslint: {
    // Don't run ESLint during builds
    ignoreDuringBuilds: true
  },
  output: 'standalone',  // Creates a standalone build
  poweredByHeader: false,  // Removes the X-Powered-By header
  compress: true,  // Enables gzip compression
  webpack: (config) => {
    config.module.rules.push({
      test: /\.css$/,
      use: ['style-loader', 'css-loader']
    });
    return config;
  },
  // Add image domains if you're using next/image
  images: {
    domains: ['cdnjs.cloudflare.com', 'unpkg.com', 'images.pexels.com'],
    unoptimized: true
  },
  trailingSlash: false,
  async headers() {
    return [
      {
        // Apply these headers to all routes in your application.
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; " +
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cityinfo.fr https://unpkg.com https://cdn.jsdelivr.net https://www.googletagmanager.com; " +
              "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://unpkg.com; " +
              "img-src 'self' data: https:; " +
              "connect-src 'self' https://trueway-matrix.p.rapidapi.com https://api.pexels.com https://eu-west-2.aws.data.mongodb-api.com https://services.cloud.mongodb.com https://eu-west-2.aws.services.cloud.mongodb.com; " +
              "font-src 'self' https://cdnjs.cloudflare.com;",
          },
        ],
      },
      {
        source: '/api/sitemap',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/xml',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/sitemap.xml',
        destination: '/api/sitemap',
      },
    ];
  },
}); 