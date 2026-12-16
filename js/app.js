const TELEGRAM_URL = "https://t.me/nefanatka145";

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Не удалось загрузить ${path}: ${response.status}`);
  return response.json();
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderError(container, error) {
  container.innerHTML = `<p class="error-message">Не получилось загрузить содержимое. Обновите страницу. <small>${escapeHtml(error.message)}</small></p>`;
}

async function renderHome() {
  const container = document.getElementById("interest-cards");
  try {
    const cards = await loadJson("./data/cards.json");
    container.innerHTML = cards.map((card, index) => `
      <a href="./card.html?id=${index}" class="card-link">
        <article class="interest-card">
          <h3>${escapeHtml(card.title)}</h3>
          <p>${escapeHtml(card.description)}</p>
          <span class="card-more">Подробнее →</span>
        </article>
      </a>
    `).join("");
  } catch (error) { renderError(container, error); }
}

async function renderWishlist() {
  const container = document.getElementById("gift-list");
  try {
    const gifts = await loadJson("./data/gifts.json");
    container.innerHTML = gifts.map(gift => `
      <article class="gift-card">
        <h2 class="gift-title">${escapeHtml(gift.title)}</h2>
        <div class="gift-photo-container">
          <img src="./${escapeHtml(gift.photo)}" alt="${escapeHtml(gift.title)}" class="gift-photo" loading="lazy">
        </div>
        <div class="gift-info">
          <p class="gift-description">${escapeHtml(gift.description)}</p>
          <p class="gift-price">${escapeHtml(gift.price)} ₽</p>
        </div>
        <div class="gift-buttons">
          <a href="${escapeHtml(gift.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-buy">Купить</a>
          <a href="${TELEGRAM_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-contact">Написать</a>
        </div>
      </article>
    `).join("");
  } catch (error) { renderError(container, error); }
}

async function renderCard() {
  const container = document.getElementById("card-detail");
  try {
    const cards = await loadJson("./data/cards.json");
    const id = Number(new URLSearchParams(location.search).get("id"));
    if (!Number.isInteger(id) || id < 0 || id >= cards.length) {
      container.innerHTML = '<h1>Карточка не найдена</h1><a class="back-link" href="./index.html">← На главную</a>';
      return;
    }
    const card = cards[id];
    container.innerHTML = `
      <a class="back-link" href="./index.html">← На главную</a>
      <h1 class="card-title">${escapeHtml(card.title)}</h1>
      <p class="card-main-description">${escapeHtml(card.description)}</p>
      <ol class="card-content-list">
        ${(card.content || []).map(item => `
          <li class="list-item">
            <div class="list-item-title">${escapeHtml(item.title)}</div>
            <div class="list-item-desc">${escapeHtml(item.description)}</div>
          </li>
        `).join("")}
      </ol>
    `;
    document.title = `${card.title} | Вишлист`;
  } catch (error) { renderError(container, error); }
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "home") renderHome();
  if (page === "wishlist") renderWishlist();
  if (page === "card") renderCard();
});
