export async function fetchCityData(cityName) {
    try {
    const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchSingleCityV4?cityLabel=${encodeURIComponent(cityName)}`);
    const cityData = await response.json();
    // console.log("Received data:", cityData);

    if (cityData) {
        return {
        cityName: cityData['Libellé_x'],
        latitude: cityData.latitude,
        longitude: cityData.longitude,
        codePostal: cityData.code_postal || 'N/A',
        region: cityData.nom_region || 'N/A',
        population: cityData.Population || 'N/A',
        departement: cityData.nom_departement || 'N/A',
        codeDepartement: cityData.code_departement || 'N/A',
        populationEvolution: cityData['Evolution annuelle moyenne de la population 2014-2020'] || 0,
        score: parseFloat(cityData.CityScore).toFixed(1) || 'N/A',
        transportScore: parseFloat(cityData.Transports).toFixed(1) || 'N/A',
        emploiScore: parseFloat(cityData.Emploi).toFixed(1) || 'N/A',
        ageScore: parseFloat(cityData.Age).toFixed(1) || 'N/A',
        educationScore: parseFloat(cityData.Education).toFixed(1) || 'N/A',
        
        matchingWeatherData: cityData.matchingWeatherData || [],

        populationDensity: cityData['Densité de population'] || 0,
        salaireMoyen: cityData['Salaire net horaire moyen 2021'] || 'N/A',
        salaireMoyenFemme: cityData['Salaire net horaire moyen des femmes 2021'] || 'N/A',
        salaireMoyenHomme: cityData['Salaire net horaire moyen des hommes 2021'] || 'N/A',
        tauxActivite: cityData['Taux d\'activité - Ensemble'] || 0,
        tauxChomage: cityData['Taux de chômage annuel moyen 2022'] || 0,
        partMoins15: cityData['Part des moins de 15 ans'] || 0,
        partMoins25: cityData['Part des moins de 25 ans 2020'] || 0,
        part25a64: cityData['Part des 25 à 64 ans 2020'] || 0,
        partPlus65: cityData['Part des 65 ans ou plus'] || 0,
        partPlus75: cityData['Part des 75 ans ou plus'] || 0,
        partPlus80: cityData['Part des 80 ans ou plus'] || 0,
        partActifVelo: cityData['Part des actifs utilisant le vélo pour aller travailler'] || 0,
        partActifTransport: cityData['Part des actifs utilisant les transports en commun'] || 0,
        partActifVoiture: cityData['Part des actifs utlisant la voiture pour aller travailler'] || 0,
        partSansDiplome: cityData['Part des non ou peu diplômés'] || 0,
        partBepcBrevet: cityData['Part dont le diplôme le plus élevé est le bepc ou le brevet'] || 0,
        partCapBep: cityData['Part dont le diplôme le plus élevé est un CAP ou un BEP'] || 0,
        partBac: cityData['Part dont le diplôme le plus élevé est le bac'] || 0,
        partBac2: cityData['Part des diplômés d\'un BAC+2'] || 0,
        partBac3Bac4: cityData['Part des diplômés d\'un BAC+3 ou BAC+4'] || 0,
        partBac5Plus: cityData['Part des diplômés d\'un BAC+5 ou plus'] || 0,
        creche: cityData['Crèche (en nombre)'] || 0,
        college: cityData['Collège (en nombre)'] || 0,
        lycee: cityData['Lycée (en nombre)'] || 0,
        ProduitsAop: cityData.matchingAOPData.map(item => item['Aire géographique']).join(', ') || 'Pas de produit répertorié.',
        hotels: cityData['Nb d\'hôtels 2023'] || 0,
        hotelRooms: cityData['Nb de chambres dans les hôtels 2023'] || 0,
        campings: cityData['Nb de terrains de camping 2023'] || 0,
        hotelsEco: cityData['Non classés ou 1 étoile (économique)'] || 0,
        hotelsMid: cityData['2 ou 3 étoiles (milieu de gamme)'] || 0,
        hotelsHigh: cityData['4 ou 5 étoiles (haut de gamme)'] || 0,
        logementMaison: cityData['Part des maisons'] || 0,
        logementAppartement: cityData['Part des appartements'] || 0,
        logementResidencePrincipale: cityData['Part des résidences principales'] || 0,
        logementResidenceSecondaire: cityData['Part des résidences secondaires et logements occasionnels'] || 0,
        logementVacant: cityData['Part des logements vacants'] || 0,
        logementSurOccupation: cityData['Part des logements en situation de sur-occupation'] || 0,
        doctor: cityData['Médecin généraliste (en nombre)'] || 0,
        nurse: cityData['Infirmier (en nombre)'] || 0,
        dentist: cityData['Chirurgien dentiste (en nombre)'] || 0,
        masseur: cityData['Masseur kinésithérapeute (en nombre)'] || 0,
        pharmacy: cityData['Pharmacie (en nombre)'] || 0,
        emergency: cityData['Service d\'urgences (en nombre)'] || 0,

        // Part de la population éloignée des équipements de proximité
        // Part de la population éloignée des équipements intermédiaires
        // Part de la population éloignée des équipements supérieurs
        
        // Part des agriculteurs
        // Part des artisans, commerçants, chefs d’entreprises
        // Part des cadres et professions intellectuelles supérieures
        // Part des emplois non salariés
        // Part des emplois salariés
        // Part des employés
        // Part des ouvriers
        // Part des professions intermédiaires
        
        // Cambriolages de logement
        // Coups et blessures volontaires
        // Coups et blessures volontaires dans le cadre familial
        // Coups et blessures volontaires hors cadre familial
        // Destructions et dégradations volontaires
        // Trafic de stupéfiants
        // Usage de stupéfiants
        // Violences sexuelles
        // Vols d'accessoires sur véhicules
        // Vols dans les véhicules
        // Vols de véhicules
        // Vols sans violence contre des personnes
        // Vols violents avec armes
        // Vols violents sans arme

        // const hotelsEco = cityData['Non classés ou 1 étoile (économique)'] || 0;
        // const hotelsMid = cityData['2 ou 3 étoiles (milieu de gamme)'] || 0;
        // const hotelsHigh = cityData['4 ou 5 étoiles (haut de gamme)'] || 0;

        };
    }
    } catch (error) {
        console.error("Failed to fetch city data", error);
        throw error;
    }
}