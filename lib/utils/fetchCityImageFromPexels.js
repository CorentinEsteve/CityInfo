export async function fetchCityImageFromPexels(cityName, apiKey) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(cityName)}+city&per_page=1&orientation=landscape`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Authorization': apiKey }
  });
  const data = await response.json();
  return data.photos.length > 0 ? data.photos[0].src.large : '/france.jpg';
} 