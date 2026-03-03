import { getCitiesByScore } from '../../../lib/server/citiesRepository';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { limit } = req.query;
    const cities = await getCitiesByScore(limit ? Number(limit) : 50);
    return res.status(200).json(cities);
  } catch (error) {
    console.error('GET /api/cities/score failed:', error);
    return res.status(500).json({
      error: 'Failed to fetch cities by score',
      details: error.message,
    });
  }
}
