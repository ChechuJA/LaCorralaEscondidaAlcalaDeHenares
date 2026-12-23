"use strict";

async function loadContent() {
  const response = await fetch("data.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`No se puede cargar el contenido (${response.status}).`);
  const data = await response.json();
  document.querySelectorAll("[data-field]").forEach((element) => {
    const value = data[element.dataset.field];
    if (typeof value === "string") element.textContent = value;
  });
  renderPhones(data.phone);
  if (Array.isArray(data.photos) && data.photos.length) {
    const gallery = document.getElementById("gallery-grid");
    const figures = data.photos.filter((photo) => photo && isMenuImageSource(photo.src)).map((photo) => {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = typeof photo.alt === "string" ? photo.alt : "";
      img.loading = "lazy";
      figure.append(img);
      if (photo.alt) figure.append(createElement("figcaption", "", photo.alt));
      return figure;
    });
    if (figures.length) gallery.replaceChildren(...figures);
  }
  renderRatings(data.ratings);
  renderReviews(data.reviews);
  renderEvents(data.events, data.eventsUrl);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderPhones(value) {
  if (typeof value !== "string" || !value.trim()) return;
  const container = document.getElementById("phone-list");
  const phones = value.split(/\s*[\/·;]\s*/).map((phone) => phone.trim()).filter((phone) => phone.replace(/\D/g, "").length >= 6);
  if (!phones.length) {
    container.textContent = value;
    return;
  }
  const nodes = [];
  phones.forEach((phone, index) => {
    if (index) nodes.push(" · ");
    const link = createElement("a", "", phone);
    link.href = `tel:${phone.replace(/[^\d+]/g, "")}`;
    nodes.push(link);
  });
  container.replaceChildren(...nodes);
}

function formatInteger(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatScore(value) {
  return value.toFixed(1).replace(".", ",");
}

function isSafeUrl(value) {
  return typeof value === "string" && /^https:\/\//.test(value);
}

function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}

function createStars(score) {
  const stars = createElement("span", "stars", "★★★★★");
  stars.style.setProperty("--rating", String(score));
  stars.setAttribute("role", "img");
  stars.setAttribute("aria-label", `${Number.isInteger(score) ? score : formatScore(score)} de 5 estrellas`);
  return stars;
}

function createExternalLink(url, text) {
  const link = createElement("a", "inline-link", text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function createRatingCard(source) {
  const card = createElement("article", "rating-card");
  const score = createElement("p", "rating-score");
  score.append(createElement("strong", "", formatScore(source.score)), createStars(source.score));
  card.append(createElement("p", "rating-source", source.name), score, createElement("p", "rating-count", `${formatInteger(source.count)} opiniones`));
  if (source.breakdown && typeof source.breakdown === "object") {
    const bars = createElement("ul", "rating-bars");
    ["5", "4", "3", "2", "1"].forEach((stars) => {
      const total = source.breakdown[stars];
      if (!Number.isInteger(total)) return;
      const row = createElement("li");
      const bar = createElement("span", "rating-bar");
      bar.style.setProperty("--value", `${Math.min(100, (total / source.count) * 100)}%`);
      row.append(createElement("span", "", `${stars} ★`), bar, createElement("span", "", formatInteger(total)));
      bars.append(row);
    });
    card.append(bars);
  }
  if (isSafeUrl(source.url)) card.append(createExternalLink(source.url, `VER EN ${source.name.toUpperCase()} ↗`));
  return card;
}

function renderRatings(ratings) {
  const sources = ratings && Array.isArray(ratings.sources)
    ? ratings.sources.filter((source) => source && isText(source.name) && typeof source.score === "number" && source.score > 0 && source.score <= 5 && Number.isInteger(source.count) && source.count > 0)
    : [];
  if (!sources.length) return;
  const badge = document.getElementById("hero-rating");
  const main = sources[0];
  badge.replaceChildren(createStars(main.score), createElement("span", "", `${formatScore(main.score)} en ${main.name} · ${formatInteger(main.count)} opiniones`));
  badge.hidden = false;
  document.getElementById("ratings-grid").replaceChildren(...sources.map(createRatingCard));
  const checkedAt = new Date(`${ratings.checkedAt}T12:00:00`);
  if (!Number.isNaN(checkedAt.getTime())) {
    document.getElementById("ratings-note").textContent = `Valoraciones públicas consultadas el ${checkedAt.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}.`;
  }
  document.getElementById("opiniones").hidden = false;
}

function renderReviews(reviews) {
  const valid = Array.isArray(reviews) ? reviews.filter((review) => review && isText(review.quote) && isText(review.source)) : [];
  if (!valid.length) return;
  const cards = valid.map((review) => {
    const card = createElement("figure", "review-card");
    if (typeof review.stars === "number" && review.stars > 0 && review.stars <= 5) card.append(createStars(review.stars));
    const quote = createElement("blockquote");
    quote.append(createElement("p", "", review.quote));
    card.append(quote, createElement("figcaption", "", isText(review.author) ? `${review.author} · ${review.source}` : `Opinión en ${review.source}`));
    return card;
  });
  document.getElementById("reviews-grid").replaceChildren(...cards);
  document.getElementById("opiniones").hidden = false;
}

function renderEvents(events, eventsUrl) {
  const valid = Array.isArray(events) ? events.filter((event) => event && isText(event.title) && isText(event.text)) : [];
  if (!valid.length) return;
  const items = valid.map((event) => {
    const item = createElement("li", "event-item");
    const meta = createElement("p", "event-meta");
    if (isText(event.date)) meta.append(createElement("span", "event-date", event.date));
    if (isText(event.tag)) meta.append(createElement("span", "event-tag", event.tag));
    item.append(meta, createElement("h3", "", event.title), createElement("p", "", event.text));
    return item;
  });
  document.getElementById("events-list").replaceChildren(...items);
  const link = document.getElementById("events-link");
  if (isSafeUrl(eventsUrl)) {
    link.href = eventsUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.hidden = false;
  }
  document.getElementById("eventos").hidden = false;
}

loadContent().catch((error) => console.error("La Corrala: error al cargar el contenido.", error));
