"use client";

export async function fetchBusinesses(coordinates, radius, type) {
  try {
    const response = await fetch(
      `https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchBusinessesV4?coordinates=${coordinates}&radius=${radius}&type=${type}`
    );

    if (!response.ok) {
      console.warn(`No ${type}s found in this area`);
      return handleNoResults(type);
    }

    const data = await response.json();
    
    if (!data || data.length === 0) {
      console.warn(`No ${type}s found in this area`);
      return handleNoResults(type);
    }

    const businessContainer = document.querySelector('.business-container');
    if (!businessContainer) {
      console.warn('Business container not found');
      return;
    }

    let html = '';
    data.forEach(business => {
      if (business.photos && business.photos.length > 0) {
        const photoReference = business.photos[0].photo_reference;
        const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${photoReference}&key=AIzaSyDPZrAFhPxF3UZ_PWa_vViR1UZBXSKjbg8`;
        
        html += generateBusinessCard(business, photoUrl);
      }
    });

    businessContainer.innerHTML = html || handleNoResults(type);

  } catch (error) {
    console.warn('Error fetching businesses:', error);
    handleNoResults(type);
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