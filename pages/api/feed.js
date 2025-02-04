import { getAllCities } from '../../lib/cities'; // Ensure this returns detailed city data

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/rss+xml");
  const baseUrl = 'https://www.yourdomain.com';

  // Fetch city data – adjust the returned fields as necessary.
  const cities = await getAllCities();

  const items = cities
    .map(city => {
      return `
        <item>
          <title>Informations sur ${city.name}</title>
          <description>${city.description}</description>
          <link>${baseUrl}/${encodeURIComponent(city.name)}</link>
          <pubDate>${new Date(city.updatedAt).toUTCString()}</pubDate>
          <guid>${baseUrl}/${encodeURIComponent(city.name)}</guid>
        </item>
      `;
    })
    .join('');

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0">
      <channel>
        <title>Flux des Informations sur les Villes Françaises</title>
        <link>${baseUrl}</link>
        <description>Mises à jour des données et informations sur les villes françaises.</description>
        ${items}
      </channel>
    </rss>`;

  res.status(200).send(rssFeed);
} 