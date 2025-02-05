import { getAllCities } from '../../lib/cities';

export default async function handler(req, res) {
  try {
    // Set proper XML content type and cache headers
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    
    const baseUrl = 'https://cityinfo.fr';
    const cities = await getAllCities();
    
    // Static pages
    const staticPages = [
      '',  // homepage
      '/en-vedette'
    ];

    // Create a properly formatted XML sitemap
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPages.map(page => `  <url>
    <loc>${baseUrl}${page}</loc>
    <changefreq>daily</changefreq>
    <priority>${page === '' ? '1.0' : '0.9'}</priority>
    <lastmod>${new Date().toISOString()}</lastmod>
  </url>`).join('\n')}
${cities.map(city => `  <url>
    <loc>${baseUrl}/city/${encodeURIComponent(city.name)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <lastmod>${new Date().toISOString()}</lastmod>
  </url>`).join('\n')}
</urlset>`;

    // Send the response
    res.status(200).send(sitemap);
  } catch (error) {
    console.error('Sitemap generation error:', error);
    res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><error>Failed to generate sitemap</error>');
  }
} 