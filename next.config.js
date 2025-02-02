module.exports = {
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
  trailingSlash: false
} 