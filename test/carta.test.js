"use strict";

const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const test = require("node:test");
const vm = require("node:vm");
const QRCode = require("qrcode");

async function runRedirect(menuUrl) {
  const source = await readFile("carta.js", "utf8");
  const elements = { "redirect-link": { href: "" }, "redirect-status": { textContent: "" } };
  let destination;
  const errors = [];
  vm.runInNewContext(source, {
    URL,
    fetch: async () => ({ ok: true, json: async () => ({ menuUrl }) }),
    document: { getElementById: (id) => elements[id] },
    window: { location: { replace: (value) => { destination = value; } } },
    console: { error: (...args) => errors.push(args) },
  });
  await new Promise(setImmediate);
  return { destination, elements, errors };
}

test("la carta abre el enlace HTTPS configurado", async () => {
  const result = await runRedirect("https://example.com/carta");
  assert.equal(result.destination, "https://example.com/carta");
  assert.equal(result.elements["redirect-link"].href, result.destination);
});

test("la carta rechaza enlaces inseguros y muestra un error", async () => {
  const result = await runRedirect("javascript:alert(1)");
  assert.equal(result.destination, undefined);
  assert.match(result.elements["redirect-status"].textContent, /No hemos podido abrir/);
  assert.equal(result.errors.length, 1);
});

test("el QR imprimible apunta a la ruta estable de la carta", async () => {
  const url = "https://chechuja.github.io/LaCorralaEscondidaAlcalaDeHenares/carta.html";
  const file = await readFile("qr-carta.svg", "utf8");
  assert.equal(file.slice(file.indexOf("<svg ")), await QRCode.toString(url, { type: "svg" }));
});
