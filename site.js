"use strict";

async function loadContent() {
  const response = await fetch("data.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`No se puede cargar el contenido (${response.status}).`);
  const data = await response.json();
  document.querySelectorAll("[data-field]").forEach((element) => {
    const value = data[element.dataset.field];
    if (typeof value === "string") element.textContent = value;
  });
  const menu = document.getElementById("menu-link");
  if (typeof data.menuUrl === "string") {
    const url = new URL(data.menuUrl);
    if (url.protocol === "https:") menu.href = url.href;
  }
  const phone = document.getElementById("phone-link");
  if (typeof data.phone === "string") phone.href = `tel:${data.phone.replace(/[^\d+]/g, "")}`;
  if (Array.isArray(data.photos) && data.photos.length) {
    const gallery = document.getElementById("gallery-grid");
    gallery.replaceChildren();
    data.photos.forEach((photo) => {
      if (!photo || typeof photo.src !== "string" || !photo.src.startsWith("data:image/")) return;
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = typeof photo.alt === "string" ? photo.alt : "";
      img.loading = "lazy";
      figure.append(img);
      if (photo.alt) {
        const caption = document.createElement("figcaption");
        caption.textContent = photo.alt;
        figure.append(caption);
      }
      gallery.append(figure);
    });
  }
}

loadContent().catch((error) => console.error("La Corrala: error al cargar el contenido.", error));
