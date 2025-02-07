export default async function handler(req, res) {
  const { cityName, mode } = req.query;
  const PEXELS_API_KEY = process.env.PEXELS_API_KEY; // Keep your API key private

  // Build the request URL – note that we search for "<cityName> city"
  const apiURL = `https://api.pexels.com/v1/search?query=${encodeURIComponent(cityName + ' city')}&per_page=1&orientation=landscape`;

  try {
    const response = await fetch(apiURL, {
      headers: {
        'Authorization': PEXELS_API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status}`);
    }

    const data = await response.json();

    // Check if data.photos exists and has at least one image
    let imageUrl;
    if (data && Array.isArray(data.photos) && data.photos.length > 0) {
      imageUrl = data.photos[0].src.large;
    } else {
      // Fallback image if no photo is found
      imageUrl = '/france.jpg';
    }
    
    if (mode === 'json') {
      // Return JSON for client-side fetch requests.
      res.status(200).json({ url: imageUrl });
    } else {
      // Set caching headers if desired.
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      // Redirect to the actual image URL so that <Image> receives a valid image.
      res.redirect(imageUrl);
    }
  } catch (error) {
    console.error('Error fetching city image:', error);
    if (mode === 'json') {
      res.status(500).json({ url: '/france.jpg' });
    } else {
      res.redirect('/france.jpg');
    }
  }
} 