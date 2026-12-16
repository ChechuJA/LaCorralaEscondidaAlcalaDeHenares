# La Corrala Escondida

Web estática para La Corrala Escondida Cóctel-Café, en Alcalá de Henares. No necesita servidor propio. La carta está incluida en la propia web y se puede actualizar desde el panel.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta al repositorio `ChechuJA/LaCorralaEscondidaAlcalaDeHenares`, en la rama `main`. No subas `node_modules`.
2. En GitHub entra en **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, selecciona `main` y `/ (root)` y guarda.
3. Espera a que termine el despliegue. La dirección prevista es `https://chechuja.github.io/LaCorralaEscondidaAlcalaDeHenares/`. Confirma que funciona antes de imprimir el QR.

El QR de [qr-carta.svg](qr-carta.svg) dirige directamente a `carta.html`, dentro de la propia web. Imprime el SVG sobre fondo blanco, sin recortarlo, y comprueba su lectura con varios móviles. Si la dirección pública de GitHub Pages o el nombre del repositorio cambian, hay que actualizar la dirección del comando `qr` en [package.json](package.json), ejecutar `npm install` y `npm run qr`, y volver a imprimirlo. Los cambios de productos o precios no obligan a cambiar el QR.

## Editar la web

1. Abre `admin.html` desde la web publicada o pulsa **Acceso equipo** al pie.
2. Conecta con un token personal de GitHub que tenga acceso de lectura y escritura a **Contents** en este repositorio. El repositorio debe existir y contener `data.json` en `main`.
3. Modifica los textos y el horario. En **Carta digital**, selecciona una categoría y un producto para editar su nombre, descripción, precio, disponibilidad y fotografía. También puedes añadir o eliminar categorías y productos. En la galería del local puedes añadir hasta tres fotos propias y escribir una descripción para cada una.
4. Pulsa **Publicar cambios**. Espera al despliegue de GitHub Pages y comprueba la página pública. Si otra persona ha editado a la vez, vuelve a conectar y revisa los datos antes de repetir los cambios.

La carta de esta web y la de Qamarero son independientes: los cambios realizados en una no se sincronizan con la otra. Las fotografías originales de los productos están en `imagenes/`. Las fotografías nuevas subidas desde el editor se comprimen y se guardan junto a la carta y la galería en `data.json`; si superan el límite indicado por el editor, utiliza menos fotos o imágenes más pequeñas.

### Crear una credencial de acceso

- Usa una cuenta propia con permiso de escritura en el repositorio. No compartas tu token con otras personas.
- En GitHub ve a **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Elige el propietario del repositorio, selecciona solo este repositorio, establece una fecha de caducidad y concede **Repository permissions → Contents → Read and write**.
- Copia el token y pégalo únicamente en el editor de la web. Permanece en memoria durante esa sesión y se envía directamente a la API de GitHub; no se guarda en el navegador ni en los archivos. Cierra la pestaña al terminar y revócalo en GitHub si se pierde o queda expuesto.
- GitHub puede limitar los tokens de grano fino de colaboradores externos. Si tu cuenta no puede crear uno con escritura para este repositorio, utiliza la edición de archivos en GitHub o consulta la [documentación de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens); no compartas el token del propietario.

**Importante:** este panel es público; la seguridad de publicación depende de los permisos de GitHub. Un token con acceso a Contents puede modificar más archivos del repositorio, no solo el contenido de la web. El panel no debe usarse desde una copia de la web que no sea de confianza. Mantén en el repositorio solo contenido apto para publicación.

## Datos pendientes de confirmar

La dirección y el teléfono proceden de fichas públicas; conviene confirmarlos con el establecimiento. Los horarios encontrados no son consistentes, por lo que la web invita a consultarlos. La galería comienza vacía deliberadamente: sube fotografías propias o autorizadas.

La carta y 185 fotografías de productos se importaron de Qamarero el 16 de diciembre de 2026 con autorización del propietario; ocho productos no tenían fotografía en la fuente. Conviene revisar precios, disponibilidad, eventos estacionales y alérgenos antes de utilizarla: por ejemplo, la fuente muestra 25 € para el «Menú navidad 1», pero su descripción indica 35 €, por lo que figura como precio pendiente de confirmación. Los vinos se muestran con sus precios de copa y botella consultados en sus opciones. La web no ofrece información de alérgenos; consulta siempre al personal.

Para inspirar el tono se consultaron [Tripadvisor](https://www.tripadvisor.com.ar/Attraction_Review-g562644-d8747894-Reviews-La_Corrala_Escondida_coctel_cafe-Alcala_De_Henares.html) y [una recopilación de opiniones](https://bebidassingulares.es/madrid/alcala-de-henares/la-corrala-escondida-coctel-cafe/). Se mencionan positivamente el entorno, el ambiente y los cócteles; también aparecen críticas sobre cócteles, atención y ventilación. No se han reproducido reseñas ni incorporado imágenes de terceros.

## Vista local

Desde esta carpeta ejecuta `python -m http.server 8000` y abre `http://localhost:8000/`. Abrir directamente `index.html` como archivo puede impedir la carga de `data.json`. El editor necesita una copia publicada del repositorio y una credencial válida para conectarse.
