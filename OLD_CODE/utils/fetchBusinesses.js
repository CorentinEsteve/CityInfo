const app = new Realm.App({ id: "villedefranceapp-uiuvw" });

export async function fetchBusinesses(location, radius, type) {
    const credentials = Realm.Credentials.anonymous();
    try {
        const user = await app.logIn(credentials);
        const businesses = await user.functions.fetchBusiness(location, radius, type);

        // Call a function to display these businesses on the UI
        displayBusinesses(businesses);
    } catch (err) {
        console.error("Failed to load businesses from Realm function:", err);
        console.error(err.message);
    }
}

function displayBusinesses(businesses) {
    const container = document.getElementById("museums");
    container.innerHTML = ''; // Clear previous results

    if (businesses.length === 0) {
        const noDataMsg = document.createElement("p");
        noDataMsg.textContent = "Aucun établissement trouvé.";
        noDataMsg.style.textAlign = "center";
        container.appendChild(noDataMsg);
    } else {
        businesses.forEach(business => {
            const card = document.createElement("div");
            card.className = "business-card";
        
            const businessName = document.createElement("h4");
            businessName.textContent = business.name;
        
            const businessAddress = document.createElement("p");
            businessAddress.textContent = business.vicinity;
        
            if (business.photoUrl) {
                const image = document.createElement("img");
                image.src = business.photoUrl;
                image.alt = `image de ${business.name}`;
                card.appendChild(image);
            }
        
            card.appendChild(businessName);
            card.appendChild(businessAddress);
        
            container.appendChild(card);
        });
    }
}

