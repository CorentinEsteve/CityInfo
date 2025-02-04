// lib/cities.js
// Example implementation – replace with your data source.
export async function getAllCities() {
  return [
    { name: 'Paris', description: 'La ville lumière', updatedAt: new Date() },
    { name: 'Lyon', description: 'Capitale gastronomique', updatedAt: new Date() },
    { name: 'Marseille', description: 'La cité phocéenne', updatedAt: new Date() },
    // ... add additional cities.
  ];
} 