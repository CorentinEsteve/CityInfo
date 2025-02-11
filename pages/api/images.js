import { createClient } from 'pexels';

const client = createClient(process.env.NEXT_PUBLIC_PEXELS_API_KEY || 'DUBSiInsQFXMUJSC8Xbx9kQGhbHnNSq7SWjVgjNRvvjUTQzmGhZhUTjy');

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
      query: `${city} france city`,
      per_page: 1,
      orientation: 'landscape',
      size: 'large'
    });

    if (result.photos && result.photos.length > 0) {
      // Use the large2x size for better quality
      const imageUrl = result.photos[0].src.large2x;
      
      return res.status(200).json({
        url: imageUrl,
        photographer: result.photos[0].photographer,
        photographerUrl: result.photos[0].photographer_url
      });
    }

    // Fallback image - using relative path from public folder
    return res.status(200).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });

  } catch (error) {
    console.error('Pexels API error:', error);
    // Return fallback image on error
    return res.status(200).json({
      url: '/france.jpg',
      photographer: null,
      photographerUrl: null
    });
  }
} 