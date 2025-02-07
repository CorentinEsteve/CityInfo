"use client";

// We need to check if we're on the client side before using Leaflet
let L;
if (typeof window !== 'undefined') {
  L = require('leaflet');
}

let mapInstance = null; // Add this to track the main map instance
let map2Instance = null;

// Add this helper function at the top level
async function ensureLeafletCss() {
  if (!document.querySelector('link[href*="leaflet.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Wait for CSS to load
    await new Promise((resolve) => {
      link.onload = resolve;
    });
  }
}

export async function generateMap(latitude, longitude) {
  await ensureLeafletCss();
  // Initialize map only after CSS is loaded
  const L = await import('leaflet');
  
  // Guard against server-side rendering
  if (typeof window === 'undefined') return;

  // Validate coordinates
  if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
    console.warn('Invalid coordinates:', { latitude, longitude });
    return;
  }

  // Wait for the map container to be available
  const container = document.getElementById('map');
  if (!container) {
    console.warn('Map container not found');
    return;
  }

  // Clean up existing map instance if it exists
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }

  // Clear any existing map instance
  container.innerHTML = '';

  mapInstance = L.map('map', {
    zoomControl: false,
  }).setView([latitude, longitude], 7);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '<a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
  }).addTo(mapInstance);

  L.marker([latitude, longitude]).addTo(mapInstance);

  return () => {
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
    }
  };
}

export const generateMap2 = async (latitude1, longitude1, latitude2, longitude2) => {
  // Guard against server-side rendering
  if (typeof window === 'undefined') return;

  // Ensure Leaflet CSS is loaded
  await ensureLeafletCss();

  // Validate coordinates
  if (!latitude1 || !longitude1 || !latitude2 || !longitude2 ||
      isNaN(latitude1) || isNaN(longitude1) || isNaN(latitude2) || isNaN(longitude2)) {
    console.warn('Invalid coordinates:', { latitude1, longitude1, latitude2, longitude2 });
    return;
  }

  // Clean up existing map instance if it exists
  if (map2Instance) {
    map2Instance.remove();
    map2Instance = null;
  }

  // Wait for the map container to be available
  const container = document.getElementById('map2');
  if (!container) {
    console.warn('Map2 container not found');
    return;
  }

  // Clear any existing map instance
  container.innerHTML = '';

  // Calculate the center of the two cities for initial map view
  const centerLat = (latitude1 + latitude2) / 2;
  const centerLng = (longitude1 + longitude2) / 2;

  const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  const blueIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  map2Instance = L.map('map2', {
    zoomControl: false,
  }).setView([centerLat, centerLng], 5);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '<a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
  }).addTo(map2Instance);

  // Add markers for both cities
  L.marker([latitude1, longitude1], { icon: redIcon }).addTo(map2Instance);
  L.marker([latitude2, longitude2], { icon: blueIcon }).addTo(map2Instance);

  return () => {
    if (map2Instance) {
      map2Instance.remove();
      map2Instance = null;
    }
  };
}; 