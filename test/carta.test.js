"use strict";

const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const vm = require("node:vm");
const test = require("node:test");
const QRCode = require("qrcode");

test("la carta importada incluye sus categorías y formatos de vino", async () => {
  const data = JSON.parse(await readFile("data.json", "utf8"));
  const items = data.menu.flatMap((group) => group.items);
  assert.ok(items.length >= 180);
  assert.ok(items.some((item) => item.name === "Mojito clásico" && item.price === "9,00€"));
  assert.ok(items.some((item) => item.name === "Ramón Bilbao" && item.price === "Copa 3,50€ · Botella 25,00€"));
  assert.ok(items.some((item) => item.name === "Botellín Victoria Málaga 20cl" && item.available === false));
  assert.match(items.find((item) => item.name === "Menú navidad 1").price, /Consultar/);
});

test("el QR imprimible apunta a la carta de esta web", async () => {
  const url = "https://chechuja.github.io/LaCorralaEscondidaAlcalaDeHenares/carta.html";
  const file = await readFile("qr-carta.svg", "utf8");
  assert.equal(file.slice(file.indexOf("<svg ")), await QRCode.toString(url, { type: "svg" }));
});

test("las fotografías de productos importadas existen localmente", async () => {
  const data = JSON.parse(await readFile("data.json", "utf8"));
  const images = data.menu.flatMap((group) => group.items).map((item) => item.image).filter((image) => image?.startsWith("imagenes/"));
  await Promise.all(images.map(async (image) => {
    assert.match(image, /^imagenes\/[a-z0-9][a-z0-9.-]*\.(jpg|png|webp)$/);
    assert.ok((await readFile(image)).length > 0);
  }));
});

test("las imágenes solo admiten archivos locales o datos de imagen", async () => {
  const source = await readFile("menu-images.js", "utf8");
  const accepts = (value) => vm.runInNewContext(`${source}\nisMenuImageSource(value)`, { value });
  assert.equal(accepts("imagenes/mojito.jpg"), true);
  assert.equal(accepts("data:image/jpeg;base64,YQ=="), true);
  assert.equal(accepts("https://example.com/image.jpg"), false);
  assert.equal(accepts("imagenes/../private.jpg"), false);
  assert.equal(accepts("data:image/svg+xml;base64,YQ=="), false);
});
