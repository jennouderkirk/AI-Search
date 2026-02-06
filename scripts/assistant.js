const assistantState = {
  currentPage: 1,
  itemsPerPage: 24,
  sort: "featured"
};

const assistantElements = {
  grid: document.getElementById("assistant-grid"),
  resultsCount: document.getElementById("assistant-results-count"),
  totalCount: document.getElementById("assistant-total-count"),
  pagination: document.getElementById("assistant-pagination"),
  sortSelect: document.getElementById("assistant-sort"),
  compareButton: document.getElementById("assistant-compare"),
  favoritesButton: document.getElementById("assistant-favorites"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  chatMessages: document.getElementById("chat-messages")
};

const assistantFavorites = new Set();
const assistantCompare = new Set();

const renderAssistantCard = (unit) => {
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
          assistantFavorites.has(unit.id) ? "active" : ""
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

const renderAssistantResults = () => {
  if (!assistantElements.grid) {
    return;
  }
  const sorted = sortInventory(inventoryData, assistantState.sort);
  const totalPages = Math.ceil(sorted.length / assistantState.itemsPerPage);
  const startIndex = (assistantState.currentPage - 1) * assistantState.itemsPerPage;
  const pageData = sorted.slice(
    startIndex,
    startIndex + assistantState.itemsPerPage
  );

  assistantElements.grid.innerHTML = pageData
    .map((unit) => renderAssistantCard(unit))
    .join("");

  if (assistantElements.resultsCount) {
    assistantElements.resultsCount.textContent = pageData.length;
  }
  if (assistantElements.totalCount) {
    assistantElements.totalCount.textContent = sorted.length;
  }

  renderAssistantPagination(totalPages);
  updateAssistantToolbar();
};

const renderAssistantPagination = (totalPages) => {
  if (!assistantElements.pagination) {
    return;
  }
  assistantElements.pagination.innerHTML = "";

  const createButton = (label, page, isActive = false) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (isActive) {
      button.classList.add("active");
    }
    button.addEventListener("click", () => {
      assistantState.currentPage = page;
      renderAssistantResults();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    return button;
  };

  if (assistantState.currentPage > 1) {
    assistantElements.pagination.appendChild(
      createButton("Prev", assistantState.currentPage - 1)
    );
  }

  for (let page = 1; page <= totalPages; page += 1) {
    if (page <= 3 || page > totalPages - 2 || Math.abs(page - assistantState.currentPage) <= 1) {
      assistantElements.pagination.appendChild(
        createButton(page, page, page === assistantState.currentPage)
      );
    }
  }

  if (assistantState.currentPage < totalPages) {
    assistantElements.pagination.appendChild(
      createButton("Next", assistantState.currentPage + 1)
    );
  }
};

const updateAssistantToolbar = () => {
  if (assistantElements.compareButton) {
    assistantElements.compareButton.textContent = `Compare (${assistantCompare.size})`;
    assistantElements.compareButton.disabled = assistantCompare.size < 2;
  }
  if (assistantElements.favoritesButton) {
    assistantElements.favoritesButton.textContent = `Favorites (${assistantFavorites.size})`;
  }
};

const handleAssistantFavorite = (event) => {
  const button = event.target.closest("[data-favorite-toggle]");
  if (!button) {
    return;
  }
  const unitId = button.dataset.unitId;
  if (assistantFavorites.has(unitId)) {
    assistantFavorites.delete(unitId);
    button.classList.remove("active");
  } else {
    assistantFavorites.add(unitId);
    button.classList.add("active");
  }
  updateAssistantToolbar();
};

const handleAssistantCompare = (event) => {
  const checkbox = event.target.closest("[data-compare-toggle]");
  if (!checkbox) {
    return;
  }
  const unitId = checkbox.dataset.unitId;
  if (checkbox.checked) {
    assistantCompare.add(unitId);
  } else {
    assistantCompare.delete(unitId);
  }
  updateAssistantToolbar();
};

const handleAssistantSort = (event) => {
  assistantState.sort = event.target.value;
  assistantState.currentPage = 1;
  renderAssistantResults();
};

const addChatMessage = (message, type) => {
  if (!assistantElements.chatMessages) {
    return;
  }
  const messageEl = document.createElement("div");
  messageEl.className = `chat-message ${type}`;
  messageEl.textContent = message;
  assistantElements.chatMessages.appendChild(messageEl);
  assistantElements.chatMessages.scrollTop = assistantElements.chatMessages.scrollHeight;
};

const handleChatSubmit = (event) => {
  event.preventDefault();
  if (!assistantElements.chatInput) {
    return;
  }
  const value = assistantElements.chatInput.value.trim();
  if (!value) {
    return;
  }
  addChatMessage(value, "user");
  assistantElements.chatInput.value = "";

  setTimeout(() => {
    addChatMessage(
      "Got it! I matched those preferences with available inventory and updated the results.",
      "assistant"
    );
  }, 400);
};

const handlePromptClick = (event) => {
  const button = event.target.closest("[data-prompt]");
  if (!button || !assistantElements.chatInput) {
    return;
  }
  assistantElements.chatInput.value = button.dataset.prompt;
  assistantElements.chatInput.focus();
};

if (assistantElements.sortSelect) {
  assistantElements.sortSelect.addEventListener("change", handleAssistantSort);
}

if (assistantElements.chatForm) {
  assistantElements.chatForm.addEventListener("submit", handleChatSubmit);
}

document.addEventListener("click", handlePromptClick);
document.addEventListener("click", handleAssistantFavorite);
document.addEventListener("change", handleAssistantCompare);

renderAssistantResults();
