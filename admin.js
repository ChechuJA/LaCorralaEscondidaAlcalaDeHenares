"use strict";

const API = "https://api.github.com/repos/ChechuJA/LaCorralaEscondidaAlcalaDeHenares/contents/data.json";
const fieldNames = ["eyebrow", "intro", "headline", "story", "address", "phone", "hours"];
const MAX_PHOTOS = 12;
const status = document.getElementById("status");
const tokenInput = document.getElementById("token");
const connectButton = document.getElementById("connect");
const fields = document.getElementById("fields");
const editor = document.getElementById("editor");
const photoList = document.getElementById("photo-list");
const photoInput = document.getElementById("photo-file");
const publishButton = document.getElementById("publish");
const groupSelect = document.getElementById("menu-group");
const itemSelect = document.getElementById("menu-item");
const itemFields = document.getElementById("item-fields");
const itemName = document.getElementById("item-name");
const itemDescription = document.getElementById("item-description");
const itemPrice = document.getElementById("item-price");
const itemAvailable = document.getElementById("item-available");
const itemImage = document.getElementById("item-image");
const itemImagePreview = document.getElementById("item-image-preview");
let token = "";
let sha = "";
let content = null;
let busy = false;

function message(text) {
  status.textContent = text;
}

function headers() {
  return { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" };
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers(), ...options.headers } });
  if (!response.ok) {
    if (response.status === 409) throw new Error("El contenido ha cambiado en GitHub. Vuelve a conectar y revisa los cambios antes de publicar.");
    if (response.status === 401 || response.status === 403 || response.status === 404) throw new Error("No se pudo acceder al repositorio. Comprueba el token, sus permisos y que el repositorio y la rama main existen.");
    throw new Error(`GitHub respondió con un error (${response.status}).`);
  }
  return response.json();
}

function decodeBase64(value) {
  const bytes = Uint8Array.from(atob(value.replace(/\s/g, "")), (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

function renderPhotos() {
  photoList.replaceChildren();
  content.photos.forEach((photo, index) => {
    const row = document.createElement("div");
    row.className = "photo-row";
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt;
    const group = document.createElement("div");
    const label = document.createElement("label");
    label.htmlFor = `photo-alt-${index}`;
    label.textContent = "Descripción de la foto";
    const input = document.createElement("input");
    input.id = label.htmlFor;
    input.maxLength = 150;
    input.value = photo.alt;
    input.required = true;
    input.addEventListener("input", () => { photo.alt = input.value; image.alt = input.value; });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.setAttribute("aria-label", `Eliminar foto ${index + 1}`);
    remove.addEventListener("click", () => { content.photos.splice(index, 1); renderPhotos(); });
    group.append(label, input);
    row.append(image, group, remove);
    photoList.append(row);
  });
}

function selectedGroup() {
  return groupSelect.value === "" ? null : content.menu[Number(groupSelect.value)];
}

function selectedItem() {
  const group = selectedGroup();
  return !group || itemSelect.value === "" ? null : group.items[Number(itemSelect.value)];
}

function renderItemFields() {
  const item = selectedItem();
  itemFields.disabled = !item;
  itemName.value = item?.name || "";
  itemDescription.value = item?.description || "";
  itemPrice.value = item?.price || "";
  itemAvailable.checked = item?.available !== false;
  itemImage.value = "";
  itemImagePreview.hidden = true;
  itemImagePreview.removeAttribute("src");
  if (item?.image) {
    if (isMenuImageSource(item.image)) {
      itemImagePreview.src = item.image;
      itemImagePreview.hidden = false;
    } else {
      message("La imagen de este producto tiene un formato no válido. Puedes sustituirla o quitarla.");
    }
  }
}

itemImagePreview.addEventListener("error", () => {
  itemImagePreview.hidden = true;
  message("No se pudo cargar la imagen de este producto. Puedes sustituirla o quitarla.");
});

function renderItems(selectedIndex = 0) {
  const group = selectedGroup();
  itemSelect.replaceChildren();
  if (!group || !group.items.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No hay productos";
    itemSelect.append(option);
  } else {
    group.items.forEach((item, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = item.name || "(Sin nombre)";
      itemSelect.append(option);
    });
    itemSelect.value = String(Math.min(selectedIndex, group.items.length - 1));
  }
  renderItemFields();
}

function renderGroups(selectedIndex = 0) {
  groupSelect.replaceChildren();
  if (!content.menu.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No hay categorías";
    groupSelect.append(option);
  } else {
    content.menu.forEach((group, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = group.name;
      groupSelect.append(option);
    });
    groupSelect.value = String(Math.min(selectedIndex, content.menu.length - 1));
  }
  renderItems();
}

groupSelect.addEventListener("change", () => renderItems());
itemSelect.addEventListener("change", renderItemFields);
itemName.addEventListener("input", () => {
  const item = selectedItem();
  if (!item) return;
  item.name = itemName.value;
  itemSelect.selectedOptions[0].textContent = item.name || "(Sin nombre)";
});
itemDescription.addEventListener("input", () => { const item = selectedItem(); if (item) item.description = itemDescription.value; });
itemPrice.addEventListener("input", () => { const item = selectedItem(); if (item) item.price = itemPrice.value; });
itemAvailable.addEventListener("change", () => { const item = selectedItem(); if (item) item.available = itemAvailable.checked; });

document.getElementById("add-group").addEventListener("click", () => {
  const input = document.getElementById("new-group");
  const name = input.value.trim();
  if (!name) { message("Escribe el nombre de la categoría."); return; }
  if (content.menu.some((group) => group.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"))) { message("Ya existe una categoría con ese nombre."); return; }
  content.menu.push({ name, items: [] });
  input.value = "";
  renderGroups(content.menu.length - 1);
});
document.getElementById("remove-group").addEventListener("click", () => {
  const group = selectedGroup();
  if (!group) { message("Selecciona una categoría."); return; }
  if (!window.confirm(`¿Eliminar la categoría «${group.name}» y todos sus productos?`)) return;
  const index = Number(groupSelect.value);
  content.menu.splice(index, 1);
  renderGroups(index);
});
document.getElementById("add-item").addEventListener("click", () => {
  const group = selectedGroup();
  if (!group) { message("Añade o selecciona una categoría primero."); return; }
  group.items.push({ name: "Nuevo producto", description: "", price: "Consultar", available: true });
  renderItems(group.items.length - 1);
  itemName.focus();
  itemName.select();
});
document.getElementById("remove-item").addEventListener("click", () => {
  const item = selectedItem();
  if (!item) { message("Selecciona un producto."); return; }
  if (!window.confirm(`¿Eliminar «${item.name}» de la carta?`)) return;
  const index = Number(itemSelect.value);
  selectedGroup().items.splice(index, 1);
  renderItems(index);
});

connectButton.addEventListener("click", async () => {
  if (busy) return;
  const candidate = tokenInput.value.trim();
  if (!candidate) { message("Introduce un token de GitHub para conectar."); return; }
  busy = true;
  connectButton.disabled = true;
  fields.disabled = true;
  token = candidate;
  tokenInput.value = "";
  try {
    message("Conectando y cargando la versión publicada en GitHub…");
    const file = await githubRequest(`${API}?ref=main`);
    const data = JSON.parse(decodeBase64(file.content));
    if (!Array.isArray(data.photos) || data.photos.some((photo) => !photo || !isMenuImageSource(photo.src) || typeof photo.alt !== "string")) throw new Error("El formato de la galería no es válido.");
    if (!Array.isArray(data.menu) || data.menu.some((group) => typeof group.name !== "string" || !Array.isArray(group.items) || group.items.some((item) => typeof item.name !== "string" || typeof item.description !== "string" || typeof item.price !== "string"))) throw new Error("El formato de la carta no es válido.");
    content = data;
    sha = file.sha;
    fieldNames.forEach((name) => { document.getElementById(name).value = data[name] || ""; });
    renderPhotos();
    renderGroups();
    fields.disabled = false;
    message("Conectado. Ya puedes editar el contenido.");
  } catch (error) {
    token = "";
    message(`No se pudo conectar: ${error.message}`);
  } finally {
    busy = false;
    connectButton.disabled = false;
  }
});

async function compressPhoto(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Selecciona una imagen JPG, PNG o WebP.");
  if (file.size > 15 * 1024 * 1024) throw new Error("La imagen original debe ocupar menos de 15 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("El navegador no puede procesar la imagen.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    bitmap.close();
  }
}

itemImage.addEventListener("change", async () => {
  const file = itemImage.files[0];
  const item = selectedItem();
  if (!file || !item || busy) return;
  busy = true;
  fields.disabled = true;
  connectButton.disabled = true;
  try {
    message("Preparando la fotografía del producto…");
    item.image = await compressPhoto(file);
    renderItemFields();
    message("Fotografía preparada. Publica los cambios para guardarla.");
  } catch (error) {
    message(`No se pudo añadir la fotografía: ${error.message}`);
  } finally {
    itemImage.value = "";
    fields.disabled = false;
    connectButton.disabled = false;
    busy = false;
  }
});

document.getElementById("remove-item-image").addEventListener("click", () => {
  const item = selectedItem();
  if (!item) return;
  delete item.image;
  renderItemFields();
  message("Fotografía retirada. Publica los cambios para guardar.");
});

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  if (!file) return;
  if (content.photos.length >= MAX_PHOTOS) { message(`La galería admite hasta ${MAX_PHOTOS} fotos. Elimina una antes de añadir otra.`); photoInput.value = ""; return; }
  busy = true;
  photoInput.disabled = true;
  publishButton.disabled = true;
  connectButton.disabled = true;
  try {
    message("Preparando la fotografía…");
    const src = await compressPhoto(file);
    content.photos.push({ src, alt: "" });
    renderPhotos();
    message("Fotografía añadida. Escribe su descripción y publica los cambios.");
  } catch (error) {
    message(`No se pudo añadir la fotografía: ${error.message}`);
  } finally {
    photoInput.value = "";
    photoInput.disabled = false;
    publishButton.disabled = false;
    connectButton.disabled = false;
    busy = false;
  }
});

editor.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy || !token || !content) return;
  if (content.photos.some((photo) => !photo.alt.trim())) { message("Añade una descripción a cada foto antes de publicar."); return; }
  if (content.menu.some((group) => !group.name.trim() || group.items.some((item) => !item.name.trim() || !item.price.trim()))) { message("Revisa la carta: todas las categorías y productos necesitan nombre, y cada producto necesita un precio o «Consultar»."); return; }
  fieldNames.forEach((name) => { content[name] = document.getElementById(name).value.trim(); });
  const json = `${JSON.stringify(content, null, 2)}\n`;
  if (new TextEncoder().encode(json).length > 700000) { message("Las fotos ocupan demasiado espacio. Prueba con menos imágenes o con fotografías más pequeñas."); return; }
  busy = true;
  fields.disabled = true;
  connectButton.disabled = true;
  try {
    message("Publicando en GitHub…");
    const result = await githubRequest(API, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: "Actualizar contenido de La Corrala", content: encodeBase64(json), sha, branch: "main" }) });
    sha = result.content.sha;
    message("Cambios guardados. GitHub Pages puede tardar unos minutos en publicarlos.");
  } catch (error) {
    message(`No se pudieron publicar los cambios: ${error.message}`);
  } finally {
    busy = false;
    fields.disabled = false;
    connectButton.disabled = false;
  }
});
