import { fetchCityImageFromPexels } from '../../../lib/utils/fetchCityImageFromPexels';

export default async function handler(req, res) {
  const { cityName } = req.query;

  try {
    const imageUrl = await fetchCityImageFromPexels(cityName);
    
    // Set caching headers
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    
    // Redirect to the optimized image
    res.redirect(imageUrl);
  } catch (error) {
    console.error('Error fetching city image:', error);
    res.redirect('/default-city-image.jpg'); // Fallback image
  }
} 