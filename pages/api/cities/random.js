import { getRandomCity } from '../../../lib/server/citiesRepository';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const city = await getRandomCity();
    return res.status(200).json(city);
  } catch (error) {
    console.error('GET /api/cities/random failed:', error);
    return res.status(500).json({
      error: 'Failed to fetch random city',
      details: error.message,
    });
  }
}
