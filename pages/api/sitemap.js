import { getAllCities } from '../../lib/cities';

export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/xml");
  const baseUrl = 'https://www.yourdomain.com';

  // Retrieve all cities – update this function to fetch your actual data.
  const cities = await getAllCities();
  
  const urls = cities
    .map(city => {
      return `
        <url>
          <loc>${baseUrl}/${encodeURIComponent(city)}</loc>
          <changefreq>daily</changefreq>
          <priority>0.8</priority>
        </url>
      `;
    })
    .join('');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${urls}
    </urlset>`;

  res.status(200).send(sitemap);
} 