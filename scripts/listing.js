const listingState = {
  currentPage: 1,
  itemsPerPage: 12,
  sort: "featured",
  view: "grid"
};

const listingElements = {
  grid: document.getElementById("inventory-grid"),
  resultsCount: document.getElementById("results-count"),
  totalCount: document.getElementById("total-count"),
  sortSelect: document.getElementById("sort-select"),
  pagination: document.getElementById("pagination"),
  compareButton: document.getElementById("compare-button"),
  favoritesButton: document.getElementById("favorites-button")
};

const listingFavorites = new Set();
const listingCompare = new Set();

const sortInventory = (data, sortValue) => {
  const sorted = [...data];
  if (sortValue === "price-low") {
    return sorted.sort((a, b) => a.salePrice - b.salePrice);
  }
  if (sortValue === "price-high") {
    return sorted.sort((a, b) => b.salePrice - a.salePrice);
  }
  if (sortValue === "length-short") {
    return sorted.sort((a, b) => a.length - b.length);
  }
  if (sortValue === "length-long") {
    return sorted.sort((a, b) => b.length - a.length);
  }
  return sorted;
};

const renderInventoryCard = (unit) => {
  const discount = unit.msrp - unit.salePrice;
  const gallery = unit.images
    .slice(0, 3)
    .map(
      (image, index) =>
        `<img src="${image}" alt="${unit.title} gallery ${index + 1}">`
    )
    .join("");

  return `
    <article class="inventory-card" data-unit-id="${unit.id}">
      <div class="card-media">
        <label class="compare-control">
          <input type="checkbox" data-compare-toggle data-unit-id="${unit.id}">
          Compare
        </label>
        <button class="favorite-btn ${
          listingFavorites.has(unit.id) ? "active" : ""
        }" data-favorite-toggle data-unit-id="${
    unit.id
  }" aria-label="Toggle favorite">
          ❤
        </button>
        <img class="primary-image" src="${unit.images[0]}" alt="${unit.title}">
        <div class="gallery">
          ${gallery}
        </div>
      </div>
      <div class="card-body">
        <div class="unit-meta">Stock #${unit.stockNumber} · ${
    unit.location
  }</div>
        <h3 class="unit-title">${unit.title}</h3>
        <ul class="specs">
          <li>${unit.type}</li>
          <li>${unit.length} ft</li>
          <li>Sleeps ${unit.sleeps}</li>
          <li>${unit.weight.toLocaleString()} lbs</li>
        </ul>
        <div class="price-box">
          <div class="price-row">
            <span>MSRP</span>
            <span>${formatCurrency(unit.msrp)}</span>
          </div>
          <div class="price-row">
            <span>Sale Price</span>
            <strong>${formatCurrency(unit.salePrice)}</strong>
          </div>
          <div class="price-row discount">
            <span>You Save</span>
            <span>${formatCurrency(discount)}</span>
          </div>
          <div class="payment">Est. ${formatCurrency(
            unit.payment
          )}/mo</div>
        </div>
        <div class="tags">
          ${unit.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
        </div>
        <div class="card-actions">
          <a class="details" href="#">View Details</a>
          <a class="phone" href="tel:2085550199">Call 208-555-0199</a>
        </div>
      </div>
    </article>
  `;
};

const renderListing = () => {
  if (!listingElements.grid) {
    return;
  }

  const sorted = sortInventory(inventoryData, listingState.sort);
  const totalPages = Math.ceil(sorted.length / listingState.itemsPerPage);
  const startIndex = (listingState.currentPage - 1) * listingState.itemsPerPage;
  const pageData = sorted.slice(
    startIndex,
    startIndex + listingState.itemsPerPage
  );

  listingElements.grid.innerHTML = pageData
    .map((unit) => renderInventoryCard(unit))
    .join("");

  listingElements.grid.classList.toggle(
    "list-view",
    listingState.view === "list"
  );

  if (listingElements.resultsCount) {
    listingElements.resultsCount.textContent = pageData.length;
  }
  if (listingElements.totalCount) {
    listingElements.totalCount.textContent = sorted.length;
  }

  renderPagination(totalPages);
  updateToolbarCounts();
};

const renderPagination = (totalPages) => {
  if (!listingElements.pagination) {
    return;
  }

  listingElements.pagination.innerHTML = "";

  const createButton = (label, page, isActive = false) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (isActive) {
      button.classList.add("active");
    }
    button.addEventListener("click", () => {
      listingState.currentPage = page;
      renderListing();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    return button;
  };

  if (listingState.currentPage > 1) {
    listingElements.pagination.appendChild(
      createButton("Prev", listingState.currentPage - 1)
    );
  }

  for (let page = 1; page <= totalPages; page += 1) {
    if (page <= 3 || page > totalPages - 2 || Math.abs(page - listingState.currentPage) <= 1) {
      listingElements.pagination.appendChild(
        createButton(page, page, page === listingState.currentPage)
      );
    }
  }

  if (listingState.currentPage < totalPages) {
    listingElements.pagination.appendChild(
      createButton("Next", listingState.currentPage + 1)
    );
  }
};

const updateToolbarCounts = () => {
  if (listingElements.compareButton) {
    listingElements.compareButton.textContent = `Compare (${listingCompare.size})`;
    listingElements.compareButton.disabled = listingCompare.size < 2;
  }
  if (listingElements.favoritesButton) {
    listingElements.favoritesButton.textContent = `Favorites (${listingFavorites.size})`;
  }
};

const handleViewToggle = (event) => {
  const button = event.target.closest("[data-view]");
  if (!button) {
    return;
  }
  listingState.view = button.dataset.view;
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === listingState.view);
  });
  renderListing();
};

const handleSortChange = (event) => {
  listingState.sort = event.target.value;
  listingState.currentPage = 1;
  renderListing();
};

const handleFavoriteToggle = (event) => {
  const button = event.target.closest("[data-favorite-toggle]");
  if (!button) {
    return;
  }
  const unitId = button.dataset.unitId;
  if (listingFavorites.has(unitId)) {
    listingFavorites.delete(unitId);
    button.classList.remove("active");
  } else {
    listingFavorites.add(unitId);
    button.classList.add("active");
  }
  updateToolbarCounts();
};

const handleCompareToggle = (event) => {
  const checkbox = event.target.closest("[data-compare-toggle]");
  if (!checkbox) {
    return;
  }
  const unitId = checkbox.dataset.unitId;
  if (checkbox.checked) {
    listingCompare.add(unitId);
  } else {
    listingCompare.delete(unitId);
  }
  updateToolbarCounts();
};

if (listingElements.sortSelect) {
  listingElements.sortSelect.addEventListener("change", handleSortChange);
}

document.addEventListener("click", handleViewToggle);
document.addEventListener("click", handleFavoriteToggle);
document.addEventListener("change", handleCompareToggle);

renderListing();
