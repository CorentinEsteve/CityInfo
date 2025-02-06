import { getAllCities } from '../../lib/cities';

export default async function handler(req, res) {
  try {
    const cities = await getAllCities();
    
    // Create XML sitemap with a consistent city name (using 'name' or fallback to 'Libellé_x')
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <!-- Home page -->
      <url>
        <loc>https://cityinfo.fr</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
      
      <!-- Featured page -->
      <url>
        <loc>https://cityinfo.fr/en-vedette</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
      </url>

      <!-- City pages -->
      ${cities
        .map(city => {
          const cityName = city.name || city['Libellé_x'] || '';
          return `
            <url>
              <loc>https://cityinfo.fr/city/${encodeURIComponent(cityName)}</loc>
              <changefreq>weekly</changefreq>
              <priority>0.8</priority>
            </url>
          `;
        })
        .join('')}
    </urlset>`;

    res.setHeader('Content-Type', 'application/xml');
    res.write(sitemap);
    res.end();
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).json({ error: 'Error generating sitemap' });
  }
} 