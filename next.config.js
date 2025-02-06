module.exports = {
  eslint: {
    // Don't run ESLint during builds
    ignoreDuringBuilds: true
  },
  output: 'standalone',  // Creates a standalone build
  poweredByHeader: false,  // Removes the X-Powered-By header
  compress: true,  // Enables gzip compression
  // Add specific configuration for production
  experimental: {
    // Enable streaming SSR
    streaming: true
  },
  // Configure build output
  distDir: '.next',
  // Configure static generation
  staticPageGenerationTimeout: 120,
  // Remove the custom webpack CSS loader—Next.js handles CSS automatically.
  // webpack: (config) => {
  //   config.module.rules.push({
  //     test: /\.css$/,
  //     use: ['style-loader', 'css-loader']
  //   });
  //   return config;
  // },
  // Add image domains if you're using next/image
  images: {
    domains: ['unpkg.com', 'images.pexels.com'],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  trailingSlash: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          }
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
      // Add cache control for static pages
      {
        source: '/city/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=60, stale-while-revalidate=59'
          }
        ]
      }
    ];
  },
  async rewrites() {
    return [
      {
        source: '/sitemap.xml',
        destination: '/api/sitemap',
      },
      {
        source: '/realm-web.js',
        destination: 'https://unpkg.com/realm-web@latest/dist/bundle.iife.js'
      },
      {
        source: '/robots.txt',
        destination: '/api/robots'
      }
    ];
  },
}; 