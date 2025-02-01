export function createWeatherParagraph(cityName1, cityName2, matchingWeatherData1, matchingWeatherData2) {
    let maxDiff = -Infinity;
    let minDiff = Infinity;
    let avgMaxDiff = 0;
    let avgMinDiff = 0;
    let totalDiff = 0;
    
    matchingWeatherData1.forEach((data1, index) => {
        const data2 = matchingWeatherData2[index];
        const diff = data1.tmoy - data2.tmoy;
        
        if (diff > maxDiff) maxDiff = diff;
        if (diff < minDiff) minDiff = diff;
        
        avgMaxDiff += (data1.tmax - data2.tmax);
        avgMinDiff += (data1.tmin - data2.tmin);
        
        totalDiff += diff;
        });

    const averageDiff = totalDiff / matchingWeatherData1.length;
    avgMaxDiff /= matchingWeatherData1.length;
    avgMinDiff /= matchingWeatherData1.length;

    let description = `En moyenne, ${cityName1} est ${averageDiff > 0 ? 'plus chaude' : 'plus froide'} de ${Math.abs(averageDiff).toFixed(2)}°C comparée à ${cityName2}. `;

    return description;
}