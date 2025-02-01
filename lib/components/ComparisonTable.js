"use client";

function getComparisonColor(value1, value2, bad = false) {
  if (value1 > value2) {
    return `style="background-color: ${bad ? '#ff6f61' : '#68b36b'};"`;  // Red if bad, green if good
  } else if (value1 < value2) {
    return `style="background-color: ${bad ? '#68b36b' : '#ff6f61'};"`;  // Green if bad, red if good
  } else {
    return 'style="background-color: #6699cc;"';  // Soft pastel blue
  }
}

export function comparisonTable(cityName1, cityName2, cityData1, cityData2) {
  // Calculate education percentages
  cityData1.partBacPlus = cityData1.partBac + cityData1.partBac2 + cityData1.partBac3Bac4 + cityData1.partBac5Plus;
  cityData2.partBacPlus = cityData2.partBac + cityData2.partBac2 + cityData2.partBac3Bac4 + cityData2.partBac5Plus;
  cityData1.partSansDiplome = cityData1.partSansDiplome + cityData1.partBepcBrevet;
  cityData2.partSansDiplome = cityData2.partSansDiplome + cityData2.partBepcBrevet;

  // Calculate per thousand ratios
  const ratios1 = calculatePerThousandRatios(cityData1);
  const ratios2 = calculatePerThousandRatios(cityData2);

  return generateTableHTML(cityName1, cityName2, cityData1, cityData2, ratios1, ratios2);
}

function calculatePerThousandRatios(cityData) {
  const population = cityData.population;
  return {
    creche: (cityData.creche / population) * 1000,
    college: (cityData.college / population) * 1000,
    lycee: (cityData.lycee / population) * 1000,
    doctor: (cityData.doctor / population) * 1000,
    nurse: (cityData.nurse / population) * 1000,
    dentist: (cityData.dentist / population) * 1000,
    masseur: (cityData.masseur / population) * 1000,
    pharmacy: (cityData.pharmacy / population) * 1000,
    emergency: (cityData.emergency / population) * 1000
  };
}

function generateTableHTML(cityName1, cityName2, cityData1, cityData2, ratios1, ratios2) {
  return `
    <div class="comparison-table">
      <table>
        <tr>
          <th>Critères</th>
          <th>${cityName1}</th>
          <th>${cityName2}</th>
        </tr>
        ${generateTableSections(cityData1, cityData2, ratios1, ratios2)}
      </table>
    </div>
  `;
}

function generateTableSections(cityData1, cityData2, ratios1, ratios2) {
  return `
    ${generateEmploymentSection(cityData1, cityData2)}
    ${generateTransportSection(cityData1, cityData2)}
    ${generateAgeSection(cityData1, cityData2)}
    ${generateEducationSection(cityData1, cityData2, ratios1, ratios2)}
    ${generateHousingSection(cityData1, cityData2)}
    ${generateHealthSection(cityData1, cityData2, ratios1, ratios2)}
    ${generateTourismSection(cityData1, cityData2)}
    ${generateCultureSection(cityData1, cityData2)}
  `;
}

function generateEmploymentSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Emplois et salaires</td>
    </tr>
    <tr>
      <td>💶 &nbsp; Salaire horaire moyen</td>
      <td ${getComparisonColor(cityData1.salaireMoyen, cityData2.salaireMoyen)}>${cityData1.salaireMoyen} €</td>
      <td ${getComparisonColor(cityData2.salaireMoyen, cityData1.salaireMoyen)}>${cityData2.salaireMoyen} €</td>
    </tr>
    <tr>
      <td>👩 &nbsp; Salaire horaire moyen des femmes</td>
      <td ${getComparisonColor(cityData1.salaireMoyenFemme, cityData2.salaireMoyenFemme)}>${cityData1.salaireMoyenFemme} €</td>
      <td ${getComparisonColor(cityData2.salaireMoyenFemme, cityData1.salaireMoyenFemme)}>${cityData2.salaireMoyenFemme} €</td>
    </tr>
    <tr>
      <td>👨 &nbsp; Salaire horaire moyen des hommes</td>
      <td ${getComparisonColor(cityData1.salaireMoyenHomme, cityData2.salaireMoyenHomme)}>${cityData1.salaireMoyenHomme} €</td>
      <td ${getComparisonColor(cityData2.salaireMoyenHomme, cityData1.salaireMoyenHomme)}>${cityData2.salaireMoyenHomme} €</td>
    </tr>
    <tr>
      <td>💼 &nbsp; Taux d'activité</td>
      <td ${getComparisonColor(cityData1.tauxActivite, cityData2.tauxActivite)}>${cityData1.tauxActivite} %</td>
      <td ${getComparisonColor(cityData2.tauxActivite, cityData1.tauxActivite)}>${cityData2.tauxActivite} %</td>
    </tr>
    <tr>
      <td>🔎 &nbsp; Taux de chômage</td>
      <td ${getComparisonColor(cityData1.tauxChomage, cityData2.tauxChomage, "bad")}>${cityData1.tauxChomage} %</td>
      <td ${getComparisonColor(cityData2.tauxChomage, cityData1.tauxChomage, "bad")}>${cityData2.tauxChomage} %</td>
    </tr>
  `;
}

function generateTransportSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Moyens de transport utilisés</td>
    </tr>
    <tr>
      <td>🚲 &nbsp; Actifs utilisant le vélo</td>
      <td ${getComparisonColor(cityData1.partActifVelo, cityData2.partActifVelo)}>${cityData1.partActifVelo} %</td>
      <td ${getComparisonColor(cityData2.partActifVelo, cityData1.partActifVelo)}>${cityData2.partActifVelo} %</td>
    </tr>
    <tr>
      <td>🚆 &nbsp; Actifs utilisant les transports en commun</td>
      <td ${getComparisonColor(cityData1.partActifTransport, cityData2.partActifTransport)}>${cityData1.partActifTransport} %</td>
      <td ${getComparisonColor(cityData2.partActifTransport, cityData1.partActifTransport)}>${cityData2.partActifTransport} %</td>
    </tr>
    <tr>
      <td>🚗 &nbsp; Actifs utilisant la voiture</td>
      <td ${getComparisonColor(cityData1.partActifVoiture, cityData2.partActifVoiture, "bad")}>${cityData1.partActifVoiture} %</td>
      <td ${getComparisonColor(cityData2.partActifVoiture, cityData1.partActifVoiture, "bad")}>${cityData2.partActifVoiture} %</td>
    </tr>
  `;
}

function generateAgeSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Répartition des âges</td>
    </tr>
    <tr>
      <td>👶 &nbsp; Part des moins de 15 ans</td>
      <td ${getComparisonColor(cityData1.partMoins15, cityData2.partMoins15)}>${cityData1.partMoins15} %</td>
      <td ${getComparisonColor(cityData2.partMoins15, cityData1.partMoins15)}>${cityData2.partMoins15} %</td>
    </tr>
    <tr>
      <td>👦 &nbsp; Part des 15 - 25 ans</td>
      <td ${getComparisonColor((cityData1.partMoins25 - cityData1.partMoins15), (cityData2.partMoins25 - cityData2.partMoins15))}>${(cityData1.partMoins25 - cityData1.partMoins15).toFixed(1)} %</td>
      <td ${getComparisonColor((cityData2.partMoins25 - cityData2.partMoins15), (cityData1.partMoins25 - cityData1.partMoins15))}>${(cityData2.partMoins25 - cityData2.partMoins15).toFixed(1)} %</td>
    </tr>
    <tr>
      <td>👨 &nbsp; Part des 25 - 64 ans</td>
      <td ${getComparisonColor(cityData1.part25a64, cityData2.part25a64)}>${cityData1.part25a64} %</td>
      <td ${getComparisonColor(cityData2.part25a64, cityData1.part25a64)}>${cityData2.part25a64} %</td>
    </tr>
    <tr>
      <td>👴 &nbsp; Part des plus de 65 ans</td>
      <td ${getComparisonColor(cityData1.partPlus65, cityData2.partPlus65)}>${cityData1.partPlus65} %</td>
      <td ${getComparisonColor(cityData2.partPlus65, cityData1.partPlus65)}>${cityData2.partPlus65} %</td>
    </tr>
  `;
}

function generateEducationSection(cityData1, cityData2, ratios1, ratios2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Éducation</td>
    </tr>
    <tr>
      <td>👨‍💼 &nbsp; Part des non diplômés</td>
      <td ${getComparisonColor(cityData1.partSansDiplome, cityData2.partSansDiplome)}>${cityData1.partSansDiplome.toFixed(1)} %</td>
      <td ${getComparisonColor(cityData2.partSansDiplome, cityData1.partSansDiplome)}>${cityData2.partSansDiplome.toFixed(1)} %</td>
    </tr>
    <tr>
      <td>📃 &nbsp; Diplômés d'un CAP, BEP ou équivalent</td>
      <td ${getComparisonColor(cityData1.partCapBep, cityData2.partCapBep)}>${cityData1.partCapBep.toFixed(1)} %</td>
      <td ${getComparisonColor(cityData2.partCapBep, cityData1.partCapBep)}>${cityData2.partCapBep.toFixed(1)} %</td>
    </tr>
    <tr>
      <td>🎓 &nbsp; Diplômés d'un BAC ou plus</td>
      <td ${getComparisonColor(cityData1.partBacPlus, cityData2.partBacPlus)}>${cityData1.partBacPlus.toFixed(1)} %</td>
      <td ${getComparisonColor(cityData2.partBacPlus, cityData1.partBacPlus)}>${cityData2.partBacPlus.toFixed(1)} %</td>
    </tr>
    <tr>
      <td>🧩 &nbsp; Crèches (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.creche, ratios2.creche)}>${ratios1.creche.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.creche, ratios1.creche)}>${ratios2.creche.toFixed(2)}</td>
    </tr>
    <tr>
      <td>👩‍🏫 &nbsp; Collèges (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.college, ratios2.college)}>${ratios1.college.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.college, ratios1.college)}>${ratios2.college.toFixed(2)}</td>
    </tr>
    <tr>
      <td>👨‍🏫 &nbsp; Lycées (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.lycee, ratios2.lycee)}>${ratios1.lycee.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.lycee, ratios1.lycee)}>${ratios2.lycee.toFixed(2)}</td>
    </tr>
  `;
}

function generateHousingSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Logements</td>
    </tr>
    <tr>
      <td>🏠 &nbsp; Maisons</td>
      <td ${getComparisonColor(cityData1.logementMaison, cityData2.logementMaison)}>${cityData1.logementMaison} %</td>
      <td ${getComparisonColor(cityData2.logementMaison, cityData1.logementMaison)}>${cityData2.logementMaison} %</td>
    </tr>
    <tr>
      <td>🏢 &nbsp; Appartements</td>
      <td ${getComparisonColor(cityData1.logementAppartement, cityData2.logementAppartement)}>${cityData1.logementAppartement} %</td>
      <td ${getComparisonColor(cityData2.logementAppartement, cityData1.logementAppartement)}>${cityData2.logementAppartement} %</td>
    </tr>
    <tr>
      <td>🏠 &nbsp; Résidences principales</td>
      <td ${getComparisonColor(cityData1.logementResidencePrincipale, cityData2.logementResidencePrincipale)}>${cityData1.logementResidencePrincipale} %</td>
      <td ${getComparisonColor(cityData2.logementResidencePrincipale, cityData1.logementResidencePrincipale)}>${cityData2.logementResidencePrincipale} %</td>
    </tr>
    <tr>
      <td>⛱️ &nbsp; Résidences secondaires</td>
      <td ${getComparisonColor(cityData1.logementResidenceSecondaire, cityData2.logementResidenceSecondaire)}>${cityData1.logementResidenceSecondaire} %</td>
      <td ${getComparisonColor(cityData2.logementResidenceSecondaire, cityData1.logementResidenceSecondaire)}>${cityData2.logementResidenceSecondaire} %</td>
    </tr>
    <tr>
      <td>👩‍👩‍👦‍👦 &nbsp; Logements sur-occupés</td>
      <td ${getComparisonColor(cityData1.logementSurOccupation, cityData2.logementSurOccupation, "bad")}>${cityData1.logementSurOccupation} %</td>
      <td ${getComparisonColor(cityData2.logementSurOccupation, cityData1.logementSurOccupation, "bad")}>${cityData2.logementSurOccupation} %</td>
    </tr>
    <tr>
      <td>🏚️ &nbsp; Logements vacants</td>
      <td ${getComparisonColor(cityData1.logementVacant, cityData2.logementVacant, "bad")}>${cityData1.logementVacant} %</td>
      <td ${getComparisonColor(cityData2.logementVacant, cityData1.logementVacant, "bad")}>${cityData2.logementVacant} %</td>
    </tr>
    <tr>
      <td>👥 &nbsp; Densité de population</td>
      <td ${getComparisonColor(cityData1.populationDensity, cityData2.populationDensity, "bad")}>${cityData1.populationDensity.toLocaleString('fr-FR')} hab/km²</td>
      <td ${getComparisonColor(cityData2.populationDensity, cityData1.populationDensity, "bad")}>${cityData2.populationDensity.toLocaleString('fr-FR')} hab/km²</td>
    </tr>
  `;
}

function generateHealthSection(cityData1, cityData2, ratios1, ratios2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Santé</td>
    </tr>
    <tr>
      <td>🩺 &nbsp; Médecins généralistes (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.doctor, ratios2.doctor)}>${ratios1.doctor.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.doctor, ratios1.doctor)}>${ratios2.doctor.toFixed(2)}</td>
    </tr>
    <tr>
      <td>💉 &nbsp; Infirmiers (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.nurse, ratios2.nurse)}>${ratios1.nurse.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.nurse, ratios1.nurse)}>${ratios2.nurse.toFixed(2)}</td>
    </tr>
    <tr>
      <td>🦷 &nbsp; Chirurgiens-dentistes (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.dentist, ratios2.dentist)}>${ratios1.dentist.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.dentist, ratios1.dentist)}>${ratios2.dentist.toFixed(2)}</td>
    </tr>
    <tr>
      <td>🧑‍⚕️ &nbsp; Masseurs-kinésithérapeutes (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.masseur, ratios2.masseur)}>${ratios1.masseur.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.masseur, ratios1.masseur)}>${ratios2.masseur.toFixed(2)}</td>
    </tr>
    <tr>
      <td>💊 &nbsp; Pharmacies (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.pharmacy, ratios2.pharmacy)}>${ratios1.pharmacy.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.pharmacy, ratios1.pharmacy)}>${ratios2.pharmacy.toFixed(2)}</td>
    </tr>
    <tr>
      <td>🏥 &nbsp; Services d'urgence (pour 1000 hab.)</td>
      <td ${getComparisonColor(ratios1.emergency, ratios2.emergency)}>${ratios1.emergency.toFixed(2)}</td>
      <td ${getComparisonColor(ratios2.emergency, ratios1.emergency)}>${ratios2.emergency.toFixed(2)}</td>
    </tr>
  `;
}

function generateTourismSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Tourisme</td>
    </tr>
    <tr>
      <td>🏨 &nbsp; Hôtels</td>
      <td ${getComparisonColor(cityData1.hotels, cityData2.hotels)}>${cityData1.hotels}</td>
      <td ${getComparisonColor(cityData2.hotels, cityData1.hotels)}>${cityData2.hotels}</td>
    </tr>
    <tr>
      <td>🛏️ &nbsp; Chambres d'hôtel</td>
      <td ${getComparisonColor(cityData1.hotelRooms, cityData2.hotelRooms)}>${cityData1.hotelRooms.toLocaleString('fr-FR')}</td>
      <td ${getComparisonColor(cityData2.hotelRooms, cityData1.hotelRooms)}>${cityData2.hotelRooms.toLocaleString('fr-FR')}</td>
    </tr>
    <tr>
      <td>🏕️ &nbsp; Terrains de camping</td>
      <td ${getComparisonColor(cityData1.campings, cityData2.campings)}>${cityData1.campings}</td>
      <td ${getComparisonColor(cityData2.campings, cityData1.campings)}>${cityData2.campings}</td>
    </tr>
  `;
}

function generateCultureSection(cityData1, cityData2) {
  return `
    <tr>
      <td colspan="3" class="comparison-table-title">Culture</td>
    </tr>
    <tr>
      <td>🧀 &nbsp; Produits AOP</td>
      <td ${getComparisonColor(cityData1.ProduitsAop !== 'Pas de produit répertorié.' ? 1 : 0, cityData2.ProduitsAop !== 'Pas de produit répertorié.' ? 1 : 0)}>
        ${cityData1.ProduitsAop !== 'Pas de produit répertorié.' ? 'Oui' : 'Non'}
      </td>
      <td ${getComparisonColor(cityData2.ProduitsAop !== 'Pas de produit répertorié.' ? 1 : 0, cityData1.ProduitsAop !== 'Pas de produit répertorié.' ? 1 : 0)}>
        ${cityData2.ProduitsAop !== 'Pas de produit répertorié.' ? 'Oui' : 'Non'}
      </td>
    </tr>
  `;
} 