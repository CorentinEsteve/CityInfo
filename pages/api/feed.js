import { fetchAllCities } from '../../lib/utils/api';

export default async function handler(req, res) {
  try {
    const cities = await fetchAllCities();
    const feed = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>CityInfo - Données des Villes de France</title>
          <link>https://cityinfo.fr</link>
          <description>Découvrez les données démographiques, économiques et environnementales des villes de France</description>
          <language>fr-fr</language>
          ${cities.map(city => `
            <item>
              <title>${city['Libellé_x']} - Données et Statistiques</title>
              <link>https://cityinfo.fr/city/${encodeURIComponent(city['Libellé_x'])}</link>
              <description>Découvrez les données démographiques, économiques et environnementales de ${city['Libellé_x']}</description>
              <guid>https://cityinfo.fr/city/${encodeURIComponent(city['Libellé_x'])}</guid>
            </item>
          `).join('')}
        </channel>
      </rss>`;

    res.setHeader('Content-Type', 'application/xml');
    res.write(feed);
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Error generating feed' });
  }
} 