import { getCitiesByPopulation } from '../../../lib/server/citiesRepository';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { searchTerm = '', limit } = req.query;
    const parsedLimit = limit ? Number(limit) : undefined;
    const cities = await getCitiesByPopulation(searchTerm, parsedLimit);
    return res.status(200).json(cities);
  } catch (error) {
    console.error('GET /api/cities failed:', error);
    return res.status(500).json({
      error: 'Failed to fetch cities',
      details: error.message,
    });
  }
}
