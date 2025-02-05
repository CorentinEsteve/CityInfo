import { getAllCities } from '../../lib/cities';

export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/xml");
  const baseUrl = 'https://cityinfo.fr';

  // Retrieve all cities – update this function to fetch your actual data.
  const cities = await getAllCities();
  
  const urls = cities
    .map(city => {
      return `
        <url>
          <loc>${baseUrl}/city/${encodeURIComponent(city.name)}</loc>
          <changefreq>weekly</changefreq>
          <priority>0.8</priority>
        </url>
      `;
    })
    .join('');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>${baseUrl}</loc>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
      ${urls}
    </urlset>`;

  res.status(200).send(sitemap);
} 