"use client";

import * as Realm from "realm-web";

const app = new Realm.App({ id: "villedefranceapp-uiuvw" });

export async function fetchBusinesses(coordinates, radius, type) {
  try {
    const credentials = Realm.Credentials.anonymous();
    const user = await app.logIn(credentials);
    const businesses = await user.functions.fetchBusiness(coordinates, radius, type);

    const businessContainer = document.querySelector('.business-container');
    if (!businessContainer) {
      console.warn('Business container not found');
      return;
    }

    if (!businesses || businesses.length === 0) {
      businessContainer.innerHTML = handleNoResults(type);
      return;
    }

    let html = '';
    businesses.forEach(business => {
      html += generateBusinessCard(business, business.photoUrl);
    });

    businessContainer.innerHTML = html;

  } catch (error) {
    console.warn('Error fetching businesses:', error);
    const businessContainer = document.querySelector('.business-container');
    if (businessContainer) {
      businessContainer.innerHTML = handleNoResults(type);
    }
  }
}

function handleNoResults(type) {
  const typeMap = {
    museum: 'musées',
    restaurant: 'restaurants',
    bar: 'bars',
    cafe: 'cafés',
    park: 'parcs',
    // Add more types as needed
  };

  const displayType = typeMap[type] || type;
  return `
    <div class="business-card">
      <p style="text-align: center; padding: 2rem;">
        Aucun ${displayType} n'a été trouvé dans cette zone.
      </p>
    </div>
  `;
}

function generateBusinessCard(business, photoUrl) {
  const rating = business.rating ? `${business.rating} / 5` : 'Non noté';
  const userRatings = business.user_ratings_total 
    ? `(${business.user_ratings_total} avis)`
    : '';

  return `
    <div class="business-card">
      ${photoUrl ? `<img src="${photoUrl}" alt="${business.name}" loading="lazy" />` : ''}
      <h4>${business.name}</h4>
      <p>Note: ${rating} ${userRatings}</p>
      ${business.vicinity ? `<p>Adresse: ${business.vicinity}</p>` : ''}
    </div>
  `;
} 