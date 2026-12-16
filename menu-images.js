"use strict";

function isMenuImageSource(value) {
  return typeof value === "string" && (/^imagenes\/[a-z0-9][a-z0-9.-]*\.(?:jpg|jpeg|png|webp)$/.test(value) || /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value));
}
