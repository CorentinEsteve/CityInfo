import { createClient } from 'pexels';

const client = createClient(process.env.PEXELS_API_KEY);

export default async function handler(req, res) {
  const { method, query } = req;
  
  if (method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { city } = query;

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  // Special case for Étampes
  if (city === 'Étampes') {
    return res.status(200).json({
      url: '/etampes.jpeg',
      photographer: null,
      photographerUrl: null
    });
  }

  try {
    if (process.env.PEXELS_API_KEY) {
      const result = await client.photos.search({
        query: `${city} france city`,
        per_page: 1,
        orientation: 'landscape',
        size: 'large'
      });

      if (result.photos?.[0]?.src?.large2x) {
        return res.status(200).json({
          url: result.photos[0].src.large2x,
          photographer: result.photos[0].photographer,
          photographerUrl: result.photos[0].photographer_url
        });
      }
    }

    return res.status(200).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });

  } catch (error) {
    console.error('Pexels API error:', error);
    return res.status(200).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });
  }
} 