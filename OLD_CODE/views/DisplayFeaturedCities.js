
export async function displayFeaturedCities() {

    const cityCardsContainer = document.querySelector('.city-cards');

    try {
    const response = await fetch(`https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByScoreV4`);
    const allCityData = await response.json();


    let cardsHTML = `
        <h3>En vedette</h3>
        <div class="featured-cities">
    `;

    for (const cityData of allCityData) {
        const cityName = cityData['Libellé_x'];
        const codePostal = cityData.code_postal || 'N/A';
        const region = cityData.nom_region || 'N/A';
        const population = cityData.Population || 'N/A';
        const departement = cityData.nom_departement || 'N/A';
        const codeDepartement = cityData.code_departement || 'N/A';
        
        cardsHTML += `
            <div class="city-card">
                <a href="/city/${encodeURIComponent(cityName)}">
                    <div class="city-card-header">
                        <div>
                            <h4>${cityName} (${codePostal.toLocaleString('fr-FR')})</h4>
                            <p>${region}</p>
                        </div>
                        <div class="cityscore">
                            <p>${parseFloat(cityData.CityScore).toFixed(1)} / 10</p>
                            <i class="fas fa-arrow-right"></i>
                        </div>
                    </div>
                </a>
            </div>
        `;
    }

    cityCardsContainer.innerHTML = cardsHTML + `</div>`;

    } catch (error) {
        console.error('An error occurred:', error);
    }
}