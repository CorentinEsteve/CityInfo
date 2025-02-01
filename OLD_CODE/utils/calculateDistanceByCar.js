// Function to calculate travel distance by car from Paris to another city
// TrueWay Matrix API
// API documentation: https://rapidapi.com/trueway/api/trueway-matrix/

export async function calculateDistanceByCar(destinationCityCoordinates) {
    const apiKey = '6a5e5b1c16msh6b26dc0404687d5p1e8604jsne2f08703f922';
    const parisCoordinates = '48.8566,2.3522';
    const url = `https://trueway-matrix.p.rapidapi.com/CalculateDrivingMatrix?origins=${parisCoordinates}&destinations=${destinationCityCoordinates}`;
  
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'trueway-matrix.p.rapidapi.com'
      }
    });
  
    if (!response.ok) {
      throw new Error(`Error fetching distance: ${response.statusText}`);
    }
  
    const data = await response.json();
    const distanceInfo = data.distances[0][0];
    const durationInfo = data.durations[0][0];
  
    return {
      distance: distanceInfo, // Distance in meters
      duration: durationInfo  // Duration in seconds
    };
  }
  