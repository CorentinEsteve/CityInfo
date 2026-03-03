import { getMongoDb } from './mongodb';

const DEFAULT_LIMIT = 50;
let resolvedCollectionName;
let resolvedTemperatureCollectionName;
let resolvedTemperatureJoinFields;
const LIST_PROJECTION = {
  _id: 0,
  Libellé_x: 1,
  name: 1,
  slug: 1,
  Population: 1,
  code_postal: 1,
  nom_region: 1,
  CityScore: 1,
};

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  const normalized = typeof value === 'string' ? value.replace(',', '.').trim() : value;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const MONTH_MAP = {
  jan: 1, january: 1, janvier: 1, janv: 1,
  feb: 2, february: 2, fevrier: 2, fev: 2, fevr: 2,
  mar: 3, march: 3, mars: 3,
  apr: 4, april: 4, avr: 4, avril: 4,
  may: 5, mai: 5,
  jun: 6, june: 6, juin: 6,
  jul: 7, july: 7, juil: 7, juillet: 7,
  aug: 8, august: 8, aout: 8,
  sep: 9, sept: 9, september: 9, septembre: 9,
  oct: 10, october: 10, octobre: 10,
  nov: 11, november: 11, novembre: 11,
  dec: 12, december: 12, decembre: 12,
};

function normalizeMonth(value) {
  const numeric = toNumber(value, null);
  if (Number.isFinite(numeric) && numeric >= 1 && numeric <= 12) {
    return Math.trunc(numeric);
  }

  if (typeof value !== 'string') return null;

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
  if (!item || typeof item !== 'object') return null;

  const month = normalizeMonth(pick(item, ['month', 'mois', 'Mois', 'm']));
  const tmoy = toNumber(pick(item, ['tmoy', 'tMoy', 'TMoy', 'temperatureMoyenne', 'moyenne', 'temp_moy']), null);
  let tmin = toNumber(pick(item, ['tmin', 'tMin', 'TMin', 'temperatureMin', 'min', 'temp_min']), null);
  let tmax = toNumber(pick(item, ['tmax', 'tMax', 'TMax', 'temperatureMax', 'max', 'temp_max']), null);

  if (!Number.isFinite(month) || !Number.isFinite(tmoy) || !Number.isFinite(tmin) || !Number.isFinite(tmax)) {
    return null;
  }

  if (tmin > tmax) {
    const tmp = tmin;
    tmin = tmax;
    tmax = tmp;
  }

  return { month, tmoy, tmin, tmax };
}

function dedupeAndSortWeather(entries) {
  const byMonth = new Map();
  for (const entry of entries) {
    if (entry && Number.isFinite(entry.month) && !byMonth.has(entry.month)) {
      byMonth.set(entry.month, entry);
    }
  }
  return Array.from(byMonth.values()).sort((a, b) => a.month - b.month);
}

function extractWeatherEntriesFromDoc(doc) {
  if (!doc || typeof doc !== 'object') return [];

  const entries = [];
  const direct = normalizeWeatherEntry(doc);
  if (direct) entries.push(direct);

  const arrayFields = ['matchingWeatherData', 'temperatures', 'temperature', 'weatherData', 'data', 'values', 'months'];
  for (const field of arrayFields) {
    if (!Array.isArray(doc[field])) continue;
    for (const item of doc[field]) {
      const normalized = normalizeWeatherEntry(item);
      if (normalized) entries.push(normalized);
    }
  }

  for (const [key, value] of Object.entries(doc)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const month = normalizeMonth(key);
    if (!Number.isFinite(month)) continue;
    const normalized = normalizeWeatherEntry({ month, ...value });
    if (normalized) entries.push(normalized);
  }

  return entries;
}

async function resolveTemperatureCollectionName(db) {
  if (resolvedTemperatureCollectionName) {
    return resolvedTemperatureCollectionName;
  }

  if (process.env.MONGODB_TEMPERATURES_COLLECTION) {
    resolvedTemperatureCollectionName = process.env.MONGODB_TEMPERATURES_COLLECTION;
    return resolvedTemperatureCollectionName;
  }

  const collections = await db.listCollections({}, { nameOnly: true }).toArray();
  const names = collections.map(({ name }) => name).filter((name) => !name.startsWith('system.'));
  const match = names.find((name) => /temperature|meteo|climat|weather/i.test(name));

  resolvedTemperatureCollectionName = match || null;
  return resolvedTemperatureCollectionName;
}

async function resolveTemperatureJoinFields(db, collectionName) {
  if (resolvedTemperatureJoinFields) {
    return resolvedTemperatureJoinFields;
  }

  const fallbackFields = [
    'name', 'Libellé_x', 'city', 'cityName', 'ville', 'commune', 'nom_commune', 'slug',
    'code_postal', 'codePostal', 'postal_code', 'zip',
    'code_commune', 'codeCommune', 'code_insee', 'codeInsee', 'insee',
    'departement', 'Département', 'nom_departement', 'code_departement',
  ];

  try {
    const docs = await db.collection(collectionName).find({}, { projection: { _id: 0 } }).limit(5).toArray();
    const discovered = new Set();

    for (const doc of docs) {
      for (const [key, value] of Object.entries(doc || {})) {
        if (!/ville|commune|name|nom|libelle|postal|zip|insee|code|departement|department/i.test(key)) continue;
        if (typeof value === 'string' || typeof value === 'number') {
          discovered.add(key);
        }
      }
    }

    resolvedTemperatureJoinFields = discovered.size > 0 ? Array.from(discovered) : fallbackFields;
  } catch (error) {
    console.warn('Unable to infer temperature join fields:', error.message);
    resolvedTemperatureJoinFields = fallbackFields;
  }

  return resolvedTemperatureJoinFields;
}

function buildTemperatureQuery(city, joinFields) {
  const explicitIdentifiers = [
    city?.name,
    city?.['Libellé_x'],
    city?.slug,
    city?.nom_commune,
    city?.commune,
    city?.ville,
    city?.cityName,
    city?.code_postal,
    city?.codePostal,
    city?.code_commune,
    city?.codeCommune,
    city?.code_insee,
    city?.codeInsee,
    city?.insee,
    city?.nom_departement,
    city?.departement,
    city?.['Département'],
    city?.code_departement,
    city?.codeDepartement,
  ];

  const inferredIdentifiers = Object.entries(city || {})
    .filter(([key, value]) => (
      /ville|commune|name|nom|libelle|postal|zip|insee|code|departement|department/i.test(key) &&
      (typeof value === 'string' || typeof value === 'number')
    ))
    .map(([, value]) => value);

  const stringIdentifiers = [...explicitIdentifiers, ...inferredIdentifiers]
    .filter((value) => value !== null && value !== undefined && String(value).trim() !== '')
    .map((value) => String(value).trim());

  const clauses = [];
  for (const identifier of new Set(stringIdentifiers)) {
    for (const field of joinFields) {
      clauses.push({ [field]: { $regex: `^${escapeRegex(identifier)}$`, $options: 'i' } });

      const numericIdentifier = toNumber(identifier, null);
      if (Number.isFinite(numericIdentifier)) {
        clauses.push({ [field]: numericIdentifier });
      }
    }
  }

  return clauses.length > 0 ? { $or: clauses } : null;
}

async function attachWeatherData(db, city) {
  if (!city) return city;
  if (Array.isArray(city.matchingWeatherData) && city.matchingWeatherData.length > 0) {
    return city;
  }

  const temperatureCollectionName = await resolveTemperatureCollectionName(db);
  if (!temperatureCollectionName) return city;
  const joinFields = await resolveTemperatureJoinFields(db, temperatureCollectionName);

  const query = buildTemperatureQuery(city, joinFields);
  if (!query) return city;

  const docs = await db.collection(temperatureCollectionName).find(query, { projection: { _id: 0 } }).limit(200).toArray();
  const weatherEntries = dedupeAndSortWeather(docs.flatMap(extractWeatherEntriesFromDoc));

  if (weatherEntries.length === 0) {
    return city;
  }

  return { ...city, matchingWeatherData: weatherEntries };
}

async function resolveCollectionName(db) {
  if (resolvedCollectionName) {
    return resolvedCollectionName;
  }

  if (process.env.MONGODB_COLLECTION) {
    resolvedCollectionName = process.env.MONGODB_COLLECTION;
    return resolvedCollectionName;
  }

  const collections = await db
    .listCollections({}, { nameOnly: true })
    .toArray();

  const prioritized = collections
    .map(({ name }) => name)
    .filter((name) => !name.startsWith('system.'))
    .sort((a, b) => {
      const aScore = /ville|cities|city|commune/i.test(a) ? 1 : 0;
      const bScore = /ville|cities|city|commune/i.test(b) ? 1 : 0;
      return bScore - aScore;
    });

  for (const name of prioritized) {
    const sample = await db
      .collection(name)
      .findOne({}, { projection: { _id: 0, Libellé_x: 1, name: 1, CityScore: 1 } });

    if (sample && (sample['Libellé_x'] || sample.name)) {
      resolvedCollectionName = name;
      return resolvedCollectionName;
    }
  }

  if (prioritized.length > 0) {
    resolvedCollectionName = prioritized[0];
    return resolvedCollectionName;
  }

  throw new Error('No MongoDB collections found in target database.');
}

async function getCitiesCollection() {
  const db = await getMongoDb();
  const collectionName = await resolveCollectionName(db);
  return db.collection(collectionName);
}

function normalizeCity(city) {
  if (!city) return city;
  if (!city.name && city['Libellé_x']) {
    return { ...city, name: city['Libellé_x'] };
  }
  return city;
}

export async function getCitiesByPopulation(searchTerm = '', limit = DEFAULT_LIMIT) {
  const collection = await getCitiesCollection();
  const normalizedSearch = (searchTerm || '').trim();

  const query = normalizedSearch
    ? {
        $or: [
          { Libellé_x: { $regex: escapeRegex(normalizedSearch), $options: 'i' } },
          { name: { $regex: escapeRegex(normalizedSearch), $options: 'i' } },
          { slug: { $regex: escapeRegex(normalizedSearch), $options: 'i' } },
        ],
      }
    : {};

  const parsedLimit = Number(limit);
  const safeLimit = Number.isFinite(parsedLimit) && parsedLimit > 0
    ? Math.floor(parsedLimit)
    : normalizedSearch
      ? DEFAULT_LIMIT
      : 0;
  let cities;

  if (!normalizedSearch && safeLimit === 0) {
    // Full dataset reads are used for internal canonical name lookups.
    // Avoid sorting here to prevent MongoDB in-memory sort limits on large collections.
    cities = await collection.find(query, { projection: LIST_PROJECTION }).toArray();
  } else {
    const cursor = collection
      .find(query, { projection: LIST_PROJECTION })
      .sort({ Population: -1 });
    if (safeLimit > 0) {
      cursor.limit(safeLimit);
    }
    cities = await cursor.toArray();
  }

  return cities.map(normalizeCity);
}

export async function getCityByName(cityName) {
  if (!cityName) {
    throw new Error('cityName is required');
  }

  const db = await getMongoDb();
  const collectionName = await resolveCollectionName(db);
  const collection = db.collection(collectionName);
  const normalized = cityName.trim();

  const city = await collection.findOne({
    $or: [
      { Libellé_x: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' } },
      { name: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' } },
      { slug: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' } },
    ],
  });

  const normalizedCity = normalizeCity(city);
  return attachWeatherData(db, normalizedCity);
}

export async function getCitiesByScore(limit = DEFAULT_LIMIT) {
  const collection = await getCitiesCollection();
  const safeLimit = Math.max(1, Number(limit) || DEFAULT_LIMIT);
  const cities = await collection
    .find({ CityScore: { $exists: true } }, { projection: LIST_PROJECTION })
    .sort({ CityScore: -1, Population: -1 })
    .limit(safeLimit)
    .toArray();

  return cities.map(normalizeCity);
}

export async function getRandomCity() {
  const collection = await getCitiesCollection();
  const result = await collection.aggregate([{ $sample: { size: 1 } }]).toArray();
  return result.map(normalizeCity);
}
