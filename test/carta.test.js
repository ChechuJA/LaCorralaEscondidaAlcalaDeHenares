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

test("la galería usa fotografías locales con descripción", async () => {
  const data = JSON.parse(await readFile("data.json", "utf8"));
  const source = await readFile("menu-images.js", "utf8");
  assert.ok(data.photos.length >= 1 && data.photos.length <= 12);
  await Promise.all(data.photos.map(async (photo) => {
    assert.equal(vm.runInNewContext(`${source}\nisMenuImageSource(value)`, { value: photo.src }), true);
    assert.ok(photo.alt.trim().length > 0);
    assert.ok((await readFile(photo.src)).length > 0);
  }));
});

test("las valoraciones, opiniones y eventos tienen datos coherentes", async () => {
  const data = JSON.parse(await readFile("data.json", "utf8"));
  assert.match(data.ratings.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  for (const source of data.ratings.sources) {
    assert.ok(source.score > 0 && source.score <= 5);
    assert.ok(Number.isInteger(source.count) && source.count > 0);
    assert.match(source.url, /^https:\/\//);
    if (source.breakdown) assert.equal(Object.values(source.breakdown).reduce((total, value) => total + value, 0), source.count);
  }
  assert.ok(data.reviews.length > 0 && data.reviews.every((review) => review.quote && review.source));
  assert.ok(data.events.length > 0 && data.events.every((event) => event.title && event.text));
  assert.match(data.eventsUrl, /^https:\/\//);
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
