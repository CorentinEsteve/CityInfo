import { cityAPI } from './api';

function toNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  const normalized = typeof value === 'string' ? value.replace(',', '.').trim() : value;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const MONTH_MAP = {
  jan: 1,
  january: 1,
  janvier: 1,
  janv: 1,
  feb: 2,
  february: 2,
  fevrier: 2,
  fevr: 2,
  fev: 2,
  mar: 3,
  march: 3,
  mars: 3,
  apr: 4,
  april: 4,
  avr: 4,
  avril: 4,
  may: 5,
  mai: 5,
  jun: 6,
  june: 6,
  juin: 6,
  jul: 7,
  july: 7,
  juil: 7,
  juillet: 7,
  aug: 8,
  august: 8,
  aout: 8,
  sept: 9,
  september: 9,
  septembre: 9,
  oct: 10,
  october: 10,
  octobre: 10,
  nov: 11,
  november: 11,
  novembre: 11,
  dec: 12,
  december: 12,
  decembre: 12,
  decembre_: 12,
};

function normalizeMonth(value) {
  const num = toNumber(value, null);
  if (Number.isFinite(num) && num >= 1 && num <= 12) {
    return Math.trunc(num);
  }

  if (typeof value !== 'string') {
    return null;
  }

  const key = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\./g, '');

  return MONTH_MAP[key] ?? null;
}

function pick(item, keys) {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(item, key) && item[key] !== undefined && item[key] !== null && item[key] !== '') {
      return item[key];
    }
  }
  return undefined;
}

function normalizeWeatherEntry(item) {
  if (Array.isArray(item)) {
    const [rawMonth, rawTmoy, rawTmin, rawTmax] = item;
    return normalizeWeatherEntry({
      month: rawMonth,
      tmoy: rawTmoy,
      tmin: rawTmin,
      tmax: rawTmax,
    });
  }

  if (!item || typeof item !== 'object') {
    return null;
  }

  const month = normalizeMonth(
    pick(item, ['month', 'mois', 'Mois', 'MONTH', 'm'])
  );

  const tmoy = toNumber(
    pick(item, [
      'tmoy',
      'tMoy',
      'TMoy',
      'temp_moy',
      'tempMoy',
      'temp_avg',
      'tempAvg',
      'avgTemp',
      'temperatureMoyenne',
      'Température moyenne',
      'moyenne',
    ]),
    null
  );

  let tmin = toNumber(
    pick(item, [
      'tmin',
      'tMin',
      'TMin',
      'temp_min',
      'tempMin',
      'minTemp',
      'temperatureMin',
      'Température minimale',
      'min',
    ]),
    null
  );

  let tmax = toNumber(
    pick(item, [
      'tmax',
      'tMax',
      'TMax',
      'temp_max',
      'tempMax',
      'maxTemp',
      'temperatureMax',
      'Température maximale',
      'max',
    ]),
    null
  );

  if (!Number.isFinite(tmoy) || !Number.isFinite(tmin) || !Number.isFinite(tmax) || !Number.isFinite(month)) {
    return null;
  }

  if (tmin > tmax) {
    const temp = tmin;
    tmin = tmax;
    tmax = temp;
  }

  return { month, tmoy, tmin, tmax };
}

function extractWeatherFromCityFields(cityData) {
  if (!cityData || typeof cityData !== 'object') {
    return [];
  }

  const byMonth = new Map();

  function getBucket(month) {
    if (!byMonth.has(month)) {
      byMonth.set(month, { month });
    }
    return byMonth.get(month);
  }

  function detectMetric(normalizedKey) {
    if (/(^|[^a-z])(tmoy|moy|moyenne|avg|average)([^a-z]|$)/.test(normalizedKey)) return 'tmoy';
    if (/(^|[^a-z])(tmin|min|minimum)([^a-z]|$)/.test(normalizedKey)) return 'tmin';
    if (/(^|[^a-z])(tmax|max|maximum)([^a-z]|$)/.test(normalizedKey)) return 'tmax';
    return null;
  }

  function detectMonthFromKey(normalizedKey) {
    const byName = normalizeMonth(normalizedKey);
    if (Number.isFinite(byName)) return byName;

    const match = normalizedKey.match(/(?:^|[^0-9])(1[0-2]|[1-9])(?:[^0-9]|$)/);
    if (!match) return null;
    return normalizeMonth(match[1]);
  }

  function registerValue(rawKey, rawValue) {
    const value = toNumber(rawValue, null);
    if (!Number.isFinite(value)) return;

    const normalizedKey = String(rawKey)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\./g, ' ')
      .replace(/[_-]+/g, ' ');

    const metric = detectMetric(normalizedKey);
    const month = detectMonthFromKey(normalizedKey);
    if (!metric || !Number.isFinite(month)) return;

    const bucket = getBucket(month);
    bucket[metric] = value;
  }

  for (const [key, value] of Object.entries(cityData)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'number' || typeof value === 'string') {
      registerValue(key, value);
      continue;
    }

    if (Array.isArray(value)) {
      for (const entry of value) {
        const normalized = normalizeWeatherEntry(entry);
        if (normalized) {
          byMonth.set(normalized.month, normalized);
        }
      }
      continue;
    }

    if (typeof value === 'object') {
      for (const [subKey, subValue] of Object.entries(value)) {
        if (typeof subValue === 'number' || typeof subValue === 'string') {
          registerValue(`${key} ${subKey}`, subValue);
        } else if (subValue && typeof subValue === 'object') {
          for (const [deepKey, deepValue] of Object.entries(subValue)) {
            if (typeof deepValue === 'number' || typeof deepValue === 'string') {
              registerValue(`${key} ${subKey} ${deepKey}`, deepValue);
            }
          }
        }
      }
    }
  }

  return Array.from(byMonth.values())
    .map((entry) => normalizeWeatherEntry(entry))
    .filter(Boolean)
    .sort((a, b) => a.month - b.month);
}

function normalizeWeatherData(rawWeatherData, cityData) {
  let source = rawWeatherData;

  if (!source) {
    return [];
  }

  if (typeof source === 'string') {
    try {
      source = JSON.parse(source);
    } catch (error) {
      console.warn('Unable to parse matchingWeatherData string:', error.message);
      return [];
    }
  }

  if (!Array.isArray(source) && typeof source === 'object') {
    const nestedArray = pick(source, ['data', 'weatherData', 'items', 'values', 'months']);
    if (Array.isArray(nestedArray)) {
      source = nestedArray;
    } else {
      // Handle object keyed by month names or month numbers.
      source = Object.entries(source).map(([monthKey, weatherValues]) => {
        if (weatherValues && typeof weatherValues === 'object') {
          return { month: monthKey, ...weatherValues };
        }
        return null;
      }).filter(Boolean);
    }
  }

  if (!Array.isArray(source)) {
    return [];
  }

  const normalized = source
    .map(normalizeWeatherEntry)
    .filter(Boolean)
    .sort((a, b) => a.month - b.month);

  // Keep one entry per month (prefer first valid encountered).
  const byMonth = new Map();
  for (const entry of normalized) {
    if (!byMonth.has(entry.month)) {
      byMonth.set(entry.month, entry);
    }
  }

  const result = Array.from(byMonth.values()).sort((a, b) => a.month - b.month);
  if (result.length > 0) {
    return result;
  }

  return extractWeatherFromCityFields(cityData);
}

async function getRawCityData(cityName) {
  if (typeof window === 'undefined') {
    const { getCityByName } = await import('../server/citiesRepository');
    return getCityByName(cityName);
  }

  return cityAPI.getCityByName(cityName);
}

export async function fetchCityData(cityName) {
  try {
    const cityData = await getRawCityData(cityName);
    const weatherData = normalizeWeatherData(cityData?.matchingWeatherData, cityData);

    if (!cityData || !cityData['Libellé_x']) {
      throw new Error('Invalid city data received');
    }

    return {
      cityName: cityData['Libellé_x'],
      latitude: parseFloat(cityData.latitude) || null,
      longitude: parseFloat(cityData.longitude) || null,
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
      matchingWeatherData: weatherData,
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
      ProduitsAop: cityData.matchingAOPData
        ? cityData.matchingAOPData.map((item) => item['Aire géographique']).join(', ')
        : 'Pas de produit répertorié.',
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
      partCadres: cityData['Part des cadres et professions intellectuelles supérieures'] || 0,
      partArtisans: cityData['Part des artisans, commerçants, chefs d’entreprises'] || 0,
      partIntermediaires: cityData['Part des professions intermédiaires'] || 0,
      partEmployes: cityData['Part des employés'] || 0,
      partOuvriers: cityData['Part des ouvriers'] || 0,
      partAgriculteurs: cityData['Part des agriculteurs'] || 0,
      coupsEtBlessures: cityData['Coups et blessures volontaires'] || 0,
      violencesIntrafamiliales: cityData['Coups et blessures volontaires dans le cadre familial'] || 0,
      violencesSexuelles: cityData['Violences sexuelles'] || 0,
      volsArmes: cityData['Vols violents avec armes'] || 0,
      volsViolents: cityData['Vols violents sans arme'] || 0,
      volsSansViolence: cityData['Vols sans violence contre des personnes'] || 0,
      cambriolages: cityData['Cambriolages de logement'] || 0,
      volsVehicules: cityData['Vols de véhicules'] || 0,
      volsDansVehicules: cityData['Vols dans les véhicules'] || 0,
      degradations: cityData['Destructions et dégradations volontaires'] || 0,
      usageStup: cityData['Usage de stupéfiants'] || 0,
      traficStup: cityData['Trafic de stupéfiants'] || 0,
      ecoleMat: cityData['École maternelle (en nombre)'] || 0,
      ecoleElem: cityData['École élémentaire (en nombre)'] || 0,
    };
  } catch (error) {
    console.error('fetchCityData failed:', {
      cityName,
      errorName: error.name,
      errorMessage: error.message,
      errorCause: error.cause,
    });
    return null;
  }
}
