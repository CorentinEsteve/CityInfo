import { getAllCities } from '../../lib/cities'; // Ensure this returns detailed city data

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/rss+xml");
  const baseUrl = 'https://cityinfo.fr';

  // Fetch city data – adjust the returned fields as necessary.
  const cities = await getAllCities();

  const items = cities
    .map(city => {
      const canonicalName = city.name || city['Libellé_x'] || '';
      return `
        <item>
          <title>Informations sur ${canonicalName}</title>
          <description>${city.description}</description>
          <link>${baseUrl}/city/${encodeURIComponent(canonicalName)}</link>
          <pubDate>${new Date(city.updatedAt).toUTCString()}</pubDate>
          <guid>${baseUrl}/city/${encodeURIComponent(canonicalName)}</guid>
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