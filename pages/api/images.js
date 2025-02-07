import { createClient } from 'pexels';

// Use the correct API key from your .env.local file
const client = createClient('DUBSiInsQFXMUJSC8Xbx9kQGhbHnNSq7SWjVgjNRvvjUTQzmGhZhUTjy');

export default async function handler(req, res) {
  const { method, query } = req;
  
  if (method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { city } = query;

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  try {
    const result = await client.photos.search({
      query: `${city} city`,
      per_page: 1,
      orientation: 'landscape'
    });

    if (result.photos && result.photos.length > 0) {
      return res.status(200).json({
        url: result.photos[0].src.large,
        photographer: result.photos[0].photographer,
        photographerUrl: result.photos[0].photographer_url
      });
    }

    // Fallback image if no results found
    return res.status(404).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });

  } catch (error) {
    console.error('Pexels API error:', error);
    return res.status(500).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });
  }
} 