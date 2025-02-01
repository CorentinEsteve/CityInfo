"use client";

export function createWeatherParagraph(cityName1, cityName2, weatherData1, weatherData2) {
  if (!Array.isArray(weatherData1) || !Array.isArray(weatherData2) || 
      weatherData1.length === 0 || weatherData2.length === 0) {
    return "Données météorologiques non disponibles.";
  }

  // Sort data by month to ensure proper comparison
  weatherData1.sort((a, b) => a.month - b.month);
  weatherData2.sort((a, b) => a.month - b.month);

  const amplitude1 = Math.max(...weatherData1.map(d => d.tmax)) - Math.min(...weatherData1.map(d => d.tmin));
  const amplitude2 = Math.max(...weatherData2.map(d => d.tmax)) - Math.min(...weatherData2.map(d => d.tmin));

  const avg1 = weatherData1.reduce((sum, d) => sum + d.tmoy, 0) / weatherData1.length;
  const avg2 = weatherData2.reduce((sum, d) => sum + d.tmoy, 0) / weatherData2.length;
  const tempDiff = Math.abs(avg1 - avg2);
  
  let description = '';
  
  // Compare average temperatures
  if (tempDiff < 0.5) {
    description = `${cityName1} et ${cityName2} ont un climat similaire avec une température moyenne de ${avg1.toFixed(1)}°C.`;
  } else {
    const warmerCity = avg1 > avg2 ? cityName1 : cityName2;
    const coolerCity = avg1 > avg2 ? cityName2 : cityName1;
    description = `${warmerCity} (${Math.max(avg1, avg2).toFixed(1)}°C) est en moyenne plus chaude que ${coolerCity} (${Math.min(avg1, avg2).toFixed(1)}°C).`;
  }

  // Add thermal amplitude information only if there's a significant difference
  if (Math.abs(amplitude1 - amplitude2) >= 2) {
    const moreVariableCity = amplitude1 > amplitude2 ? cityName1 : cityName2;
    description += ` ${moreVariableCity} connaît des variations de température plus importantes.`;
  }

  return description;
} 