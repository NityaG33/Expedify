const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("input", async () => {
        const query = searchInput.value;

        const response = await fetch(
            `/listings/search?q=${encodeURIComponent(query)}`
        );

        const listings = await response.json();

        displayListings(listings);
    });
}

function displayListings(listings) {
    const container = document.getElementById("listingsContainer");
    const filters = document.getElementById("filters");

    if (!container) return;

    container.innerHTML = "";

    if (listings.length === 0) {
        if (filters) filters.style.display = "none";

        container.innerHTML = `
            <div class="d-flex flex-column align-items-center justify-content-center w-100 my-5 pt-5">
                <i class="fa-solid fa-location-dot fa-3x mb-3 text-secondary"></i>
                <h3>No destinations found</h3>
                <p class="text-muted">
                    Try searching for another destination.
                </p>
            </div>
        `;
        return;
    }

    if (filters) filters.style.display = "flex";

    let html = "";

    listings.forEach(listing => {
        html += `
            <a href="/listings/${listing._id}" class="listing-link">
                <div class="card listing-card">
                    <img
                        src="${listing.image.url}"
                        class="card-img-top"
                        style="height:20rem;"
                    >
                    <div class="card-body">
                        <h5 class="card-title">${listing.title}</h5>
                        <p class="card-location">${listing.location}</p>
                        <div class="card-price-section">
                            <span class="card-price">
                                ₹${listing.price.toLocaleString("en-IN")}
                            </span>
                            <span class="card-per-night">
                                avg per night
                            </span>
                        </div>
                    </div>
                </div>
            </a>
        `;
    });

    container.innerHTML = html;
}