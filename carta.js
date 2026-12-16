"use strict";

async function openMenu() {
  const response = await fetch("data.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`Error al cargar la carta (${response.status}).`);
  const data = await response.json();
  const url = new URL(data.menuUrl);
  if (url.protocol !== "https:") throw new Error("La dirección de la carta no es segura.");
  document.getElementById("redirect-link").href = url.href;
  window.location.replace(url.href);
}

openMenu().catch((error) => {
  console.error("La Corrala: no se pudo abrir la carta.", error);
  document.getElementById("redirect-status").textContent = "No hemos podido abrir la carta automáticamente. Prueba el enlace siguiente.";
});
