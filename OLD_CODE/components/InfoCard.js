export function infoCard(value, moyennes, emoji, number, unit, text) {
    const percentage = (moyennes !== 0) ? ((value / moyennes) * 100).toFixed(2) : 0;
    let populationPercentage, medianPercentage, city1, city2, bestCityLetter;

    if (percentage <= 100) {
        populationPercentage = 100;
        medianPercentage = percentage;
    } else {
        populationPercentage = 100 / (percentage / 100);
        medianPercentage = 100;
    }

    // Get the current two city from the URL separated by -vs- if url contains vs
    if(window.location.href.includes('-vs-')) {
        const currentCities = window.location.href.split('/').pop().split('-vs-');
        city1 = decodeURIComponent(currentCities[0]);
        city2 = decodeURIComponent(currentCities[1]);
    }

    if (moyennes !== undefined) {
        let textColor;
        let color1;
        let color2;
        let cityLetter;
        let comparisonText;
        let cityColor;
        
        if (city1 && city2) {
            color1 = '#EE82EE';
            color2 = '#32AAFF';
            textColor = 'green';
            
            if (value > moyennes) {
                comparisonText = `Meilleur : ${city1}`;
                bestCityLetter = city1.charAt(0);
                cityColor = color1;
                cityLetter = `<p class="comparison-letter" style="background-color: ${cityColor};">${bestCityLetter}</p>`
            } else if (value < moyennes) {
                comparisonText = `Meilleur : ${city2}`;
                bestCityLetter = city2.charAt(0);
                cityColor = color2;
                cityLetter = `<p class="comparison-letter" style="background-color: ${cityColor};">${bestCityLetter}</p>`
            } else {
                textColor = 'darkslateblue';
                comparisonText = `Comparable`;
        }

    } else {
        color2 = 'lightgrey';

        if (percentage >= 96 && percentage <= 104) {
            color1 = 'darkslateblue'; // Use light blue for "égal à la moyenne"
            textColor = 'darkslateblue';
            comparisonText = 'Proche de la moyenne';
        } else {
            color1 = percentage <= 100 ? 'firebrick' : 'green'; // Determine text color for other cases
            textColor = percentage <= 100 ? 'firebrick' : 'green';
            comparisonText = percentage <= 100 ? 'Inférieur à la moyenne' : 'Supérieur à la moyenne';
        }
    }

    emoji = `<div class="emoji">${emoji}</div>`;
    if (emoji === '<div class="emoji"></div>') {
        emoji = '';
    }
    
    return `
        <div class="comparison-container">
            ${emoji}
            <p class="number">${number + ' ' + unit}</p>
        </div>
        <div class="comparison-info">
            <p>${text}</p>
        </div>
        <div class="comparison">
            <div class="comparison-line" style="width: ${medianPercentage}%; background-color: ${color1};"></div>
            <div class="comparison-line" style="width: ${populationPercentage}%; background-color: ${color2}"></div>
            <div class="comparison-text-container">
                ${cityLetter || ''}
                <p class="comparison-text" style="color: ${textColor}">${comparisonText}</p>
            </div>
        </div>
    `;
    }
}
