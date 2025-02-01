export const generateMap = (latitude, longitude) => {
    const map = L.map('map', {
        zoomControl: false,
    }).setView([latitude, longitude], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '<a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
    }).addTo(map);

    L.marker([latitude, longitude]).addTo(map);
};


export const generateMap2 = (latitude1, longitude1, latitude2, longitude2) => {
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

    const map = L.map('map2', {
        zoomControl: false,
    }).setView([centerLat, centerLng], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '<a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
    }).addTo(map);

    // Add markers for both cities
    L.marker([latitude1, longitude1], { icon: redIcon }).addTo(map);
    L.marker([latitude2, longitude2], { icon: blueIcon }).addTo(map);
};