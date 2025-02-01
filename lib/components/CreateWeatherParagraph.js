"use client";

export function createWeatherParagraph(cityName1, cityName2, weatherData1, weatherData2) {
  const calculateAverageTemp = (data) => {
    if (!data || !Array.isArray(data)) return null;
    const sum = data.reduce((acc, curr) => acc + curr, 0);
    return (sum / data.length).toFixed(1);
  };

  const calculateAmplitude = (data) => {
    if (!data || !Array.isArray(data)) return null;
    const max = Math.max(...data);
    const min = Math.min(...data);
    return (max - min).toFixed(1);
  };

  const avg1 = calculateAverageTemp(weatherData1);
  const avg2 = calculateAverageTemp(weatherData2);
  const amplitude1 = calculateAmplitude(weatherData1);
  const amplitude2 = calculateAmplitude(weatherData2);

  if (!avg1 || !avg2 || !amplitude1 || !amplitude2) {
    return "Données météorologiques non disponibles.";
  }

  let description = `La température moyenne annuelle est de ${avg1}°C à ${cityName1} et de ${avg2}°C à ${cityName2}. `;

  if (Math.abs(avg1 - avg2) < 0.5) {
    description += "Les deux villes ont des températures moyennes très similaires. ";
  } else {
    const warmerCity = avg1 > avg2 ? cityName1 : cityName2;
    const tempDiff = Math.abs(avg1 - avg2).toFixed(1);
    description += `${warmerCity} est en moyenne plus chaude de ${tempDiff}°C. `;
  }

  description += `L'amplitude thermique est de ${amplitude1}°C à ${cityName1} et de ${amplitude2}°C à ${cityName2}. `;

  if (Math.abs(amplitude1 - amplitude2) < 0.5) {
    description += "Les variations de température sont similaires dans les deux villes.";
  } else {
    const moreVariableCity = amplitude1 > amplitude2 ? cityName1 : cityName2;
    description += `Les températures sont plus variables à ${moreVariableCity}.`;
  }

  return description;
} 