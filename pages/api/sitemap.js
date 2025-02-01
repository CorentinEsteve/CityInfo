import { fetchAllCities } from '../../lib/utils/api';

const generateSitemap = (cities) => {
  return `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>https://cityinfo.fr</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
      ${cities
        .map((city) => {
          return `
        <url>
          <loc>https://cityinfo.fr/city/${encodeURIComponent(city['Libellé_x'])}</loc>
          <changefreq>weekly</changefreq>
          <priority>0.8</priority>
        </url>
      `;
        })
        .join('')}
    </urlset>`;
};

export default async function handler(req, res) {
  try {
    const cities = await fetchAllCities();
    const sitemap = generateSitemap(cities);

    res.setHeader('Content-Type', 'text/xml');
    res.write(sitemap);
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Error generating sitemap' });
  }
} 