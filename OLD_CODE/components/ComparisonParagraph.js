export function comparisonParagraph(cityName1, cityName2, cityData1, cityData2) {
    let description = "";

    const compareAgeGroup = (city1Percentage, city2Percentage) => {
        if (city1Percentage > city2Percentage) {
            return 1; // City 1 has a higher percentage
        } else if (city1Percentage < city2Percentage) {
            return -1; // City 2 has a higher percentage
        } else {
            return 0; // Both cities have approximately the same percentage
        }
    };

    const moins15Comparison = compareAgeGroup(cityData1.partMoins15, cityData2.partMoins15);
    const moins25Comparison = compareAgeGroup((cityData1.partMoins25 - cityData1.partMoins15), (cityData2.partMoins25 - cityData2.partMoins15));
    const part25a64Comparison = compareAgeGroup(cityData1.part25a64, cityData2.part25a64);
    const plus65Comparison = compareAgeGroup(cityData1.partPlus65, cityData2.partPlus65);

    if (moins15Comparison > 0 && moins25Comparison > 0 && part25a64Comparison < 0 && plus65Comparison < 0) {
        description = `${cityName1} a une population plus jeune que ${cityName2}.`;
    } else if (moins15Comparison < 0 && moins25Comparison < 0 && part25a64Comparison > 0 && plus65Comparison > 0) {
        description = `${cityName2} a une population plus jeune que ${cityName1}.`;
    } else if (plus65Comparison > 0) {
        description = `${cityName2} a une population plus jeune que ${cityName1}.`;
    } else if (moins15Comparison > 0) {
        description = `${cityName1} a une population plus jeune que ${cityName2}.`;
    } else {
        description = `Les deux villes ont des distributions d'âge assez similaires.`;
    }

    return description;
}