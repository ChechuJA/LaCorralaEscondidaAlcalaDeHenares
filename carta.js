"use strict";

const search = document.getElementById("menu-search");
const category = document.getElementById("menu-category");
const sections = document.getElementById("menu-sections");
const status = document.getElementById("menu-status");
let menu = [];

function normalized(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

function renderMenu() {
  const query = normalized(search.value.trim());
  const selected = category.value;
  let count = 0;
  sections.replaceChildren();
  menu.forEach((group, index) => {
    if (selected !== "" && selected !== String(index)) return;
    const items = group.items.filter((item) => normalized(`${item.name} ${item.description} ${group.name}`).includes(query));
    if (!items.length) return;
    count += items.length;
    const section = document.createElement("section");
    section.className = "carta-group";
    const title = document.createElement("h3");
    title.textContent = group.name;
    const grid = document.createElement("div");
    grid.className = "carta-items";
    items.forEach((item) => {
      const article = document.createElement("article");
      article.className = "carta-item";
      if (item.image) {
        if (isMenuImageSource(item.image)) {
          const image = document.createElement("img");
          image.className = "carta-item-image";
          image.src = item.image;
          image.alt = "";
          image.loading = "lazy";
          image.width = 100;
          image.height = 100;
          image.addEventListener("error", () => {
            console.error(`No se pudo cargar la imagen de ${item.name}.`);
            image.remove();
          });
          article.append(image);
        } else {
          console.error(`La imagen de ${item.name} tiene un formato no válido.`);
        }
      }
      const details = document.createElement("div");
      details.className = "carta-item-details";
      const heading = document.createElement("div");
      heading.className = "carta-item-heading";
      const name = document.createElement("h4");
      name.textContent = item.name;
      const price = document.createElement("span");
      price.className = "carta-price";
      price.textContent = item.available === false ? "No disponible" : item.price;
      heading.append(name, price);
      details.append(heading);
      if (item.description) {
        const description = document.createElement("p");
        description.textContent = item.description;
        details.append(description);
      }
      article.append(details);
      grid.append(article);
    });
    section.append(title, grid);
    sections.append(section);
  });
  status.textContent = count ? `${count} ${count === 1 ? "producto" : "productos"}` : "No hemos encontrado productos con esa búsqueda.";
}

async function loadMenu() {
  const response = await fetch("data.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`Error al cargar la carta (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data.menu) || data.menu.some((group) => typeof group.name !== "string" || !Array.isArray(group.items) || group.items.some((item) => typeof item.name !== "string" || typeof item.description !== "string" || typeof item.price !== "string"))) throw new Error("El formato de la carta no es válido.");
  menu = data.menu;
  menu.forEach((group, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = group.name;
    category.append(option);
  });
  renderMenu();
}

search.addEventListener("input", renderMenu);
category.addEventListener("change", renderMenu);
loadMenu().catch((error) => {
  console.error("La Corrala: no se pudo cargar la carta.", error);
  status.textContent = "No hemos podido cargar la carta. Inténtalo de nuevo o pregunta a nuestro equipo.";
});
