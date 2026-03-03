import { getCityByName } from '../../../lib/server/citiesRepository';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { cityName } = req.query;
    const city = await getCityByName(cityName);

    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }

    return res.status(200).json(city);
  } catch (error) {
    console.error('GET /api/cities/[cityName] failed:', error);
    return res.status(500).json({
      error: 'Failed to fetch city',
      details: error.message,
    });
  }
}
