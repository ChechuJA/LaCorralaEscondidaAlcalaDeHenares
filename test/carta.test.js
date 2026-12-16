"use strict";

const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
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
