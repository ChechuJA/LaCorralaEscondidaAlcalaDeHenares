# La Corrala Escondida

Web estática para La Corrala Escondida Cóctel-Café, en Alcalá de Henares. No necesita servidor propio. La carta está incluida en la propia web y se puede actualizar desde el panel, sin instalar nada ni tener GitHub Copilot.

## Guía rápida para el equipo

### Cambiar un precio o producto

1. Entra en la web publicada y pulsa **Acceso equipo** al final de la página. También puedes abrir `admin.html` en esa misma dirección.
2. Introduce tu token personal de GitHub y pulsa **Conectar**. La primera vez, sigue las instrucciones de [crear una credencial](#crear-una-credencial-de-acceso); necesitas una cuenta con permiso de escritura en el repositorio.
3. En **Carta digital**, elige una **Categoría** y un **Producto**. Cambia el **Precio**, por ejemplo `9,50€` o `Consultar`. También puedes cambiar el nombre, la descripción y la fotografía.
4. Si el producto se ha agotado, desmarca **Disponible**: seguirá apareciendo, pero mostrará «No disponible» en lugar del precio. Usa **Añadir producto** o **Eliminar producto** si corresponde; eliminar una categoría también elimina sus productos.
5. Pulsa **Publicar cambios** al final y espera el mensaje «Cambios guardados». Espera después a que termine el despliegue y comprueba la carta pública. Si no ves el cambio, recarga la página y comprueba el estado del despliegue.

Los cambios solo se publican al pulsar el botón; cerrar la pestaña antes los descarta. Si aparece un aviso de que otra persona ha modificado el contenido, volver a conectar carga su versión y descarta tus cambios sin publicar: anótalos antes y repítelos tras revisar la información.

### Cambiar el resto de la web

- En **Edita la información** puedes modificar los textos de presentación, la dirección, el teléfono y el horario.
- En **Galería** puedes añadir hasta tres fotografías propias o autorizadas y escribir una descripción para cada una. Las fotografías de productos y galería admiten JPG, PNG o WebP de menos de 15 MB cada una; el editor las comprime. Si indica que las fotos ocupan demasiado espacio, utiliza menos imágenes o más pequeñas.
- Los botones de añadir, eliminar o cambiar fotos también requieren pulsar **Publicar cambios**. Revisa la web tras publicar.
- La carta de esta web y la de Qamarero son independientes: los cambios realizados en una no se sincronizan con la otra. Confirma los precios y la disponibilidad en ambas.

Si no puedes acceder al panel, pide ayuda a la persona responsable del repositorio. Como alternativa técnica, una persona con permiso de escritura puede editar [data.json](data.json) en GitHub: abrir el archivo, pulsar el lápiz, modificar solo los campos necesarios respetando el formato JSON y guardar con **Commit changes**. Un cambio incorrecto de comillas o comas puede impedir que cargue la carta; revisa la web tras publicar.

### Crear una credencial de acceso

- El responsable del repositorio debe dar permiso de escritura a cada administrador en su propia cuenta de GitHub. No hace falta GitHub Copilot.
- En GitHub ve a **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Elige el propietario del repositorio, selecciona solo este repositorio, establece una fecha de caducidad y concede **Repository permissions → Contents → Read and write**.
- Copia el token y pégalo únicamente en el panel de la web oficial. Se mantiene en memoria durante esa sesión y se envía directamente a la API de GitHub; no se guarda en el navegador ni en los archivos. Cierra la pestaña al terminar y revócalo en GitHub si se pierde o queda expuesto. Al caducar, crea otro.
- GitHub puede limitar los tokens de grano fino de colaboradores externos. Si tu cuenta no puede crear uno con escritura para este repositorio, utiliza la edición de archivos en GitHub o consulta la [documentación de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens); no compartas el token del propietario.

**Importante:** el panel es público; la seguridad de publicación depende de los permisos de GitHub. Un token con acceso a Contents puede modificar más archivos del repositorio, no solo el contenido de la web. No lo compartas ni lo introduzcas en una copia de la web que no sea de confianza. Mantén en el repositorio solo contenido apto para publicación.

## Dominio y alojamiento recomendado

Para una web informativa como esta, una opción económica es **Cloudflare Pages**, conectado al repositorio de GitHub: su plan gratuito permite dominio propio y hasta 500 despliegues al mes. El dominio se compra y renueva aparte; compara el precio de renovación, no solo la oferta del primer año. Consulta los [límites actuales](https://developers.cloudflare.com/pages/platform/limits/) antes de contratar. No hace falta contratar un servidor ni una base de datos para esta versión.

Para ponerlo en marcha, la persona técnica puede [importar el repositorio en Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), elegir `main` como rama de producción, `exit 0` como comando de compilación y la raíz del proyecto (`.`) como directorio de salida. Cada publicación del panel actualiza `data.json` en GitHub; Cloudflare debe estar conectado a esa rama para desplegarla automáticamente. Después, [añade el dominio en Pages y configura el DNS](https://developers.cloudflare.com/pages/configuration/custom-domains/); para usar el dominio raíz, Cloudflare requiere gestionar sus servidores DNS. Verifica HTTPS, la carta y el panel en el dominio definitivo. El panel seguirá mencionando GitHub Pages en sus mensajes, aunque el despliegue lo haga Cloudflare.

Este panel es útil para las pruebas, pero requiere cuentas y credenciales de GitHub y da permisos amplios sobre el repositorio. Si el equipo necesita acceso sencillo sin GitHub o permisos limitados solo a la carta, habría que implantar un gestor de contenidos con autenticación y permisos adecuados; contratar un dominio o alojamiento por sí solo no añade esas funciones.

Para pruebas también se puede usar GitHub Pages como se indica abajo. Antes de usarlo para un negocio, revisa sus [límites y condiciones de uso](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits); GitHub restringe ciertos usos comerciales.

## Publicar pruebas en GitHub Pages

1. Sube el contenido de esta carpeta al repositorio `ChechuJA/LaCorralaEscondidaAlcalaDeHenares`, en la rama `main`. No subas `node_modules`.
2. En GitHub entra en **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, selecciona `main` y `/ (root)` y guarda.
3. Espera a que termine el despliegue. La dirección prevista es `https://chechuja.github.io/LaCorralaEscondidaAlcalaDeHenares/`. Confirma que funciona antes de imprimir el QR.

El QR de [qr-carta.svg](qr-carta.svg) dirige actualmente a la carta de GitHub Pages. Imprime el SVG sobre fondo blanco, sin recortarlo, y comprueba su lectura con varios móviles. Al cambiar al dominio definitivo o cambiar la dirección de la carta, actualiza la URL del comando `qr` en [package.json](package.json) y la URL esperada en la prueba de [test/carta.test.js](test/carta.test.js); instala las dependencias con `npm install` si todavía no están instaladas, ejecuta `npm run qr` y `npm test`, y vuelve a imprimirlo. Mantén operativa la dirección anterior o configura una redirección si ya hay QR impresos. Los cambios de productos o precios no obligan a cambiar el QR.

## Datos pendientes de confirmar

La dirección y el teléfono proceden de fichas públicas; conviene confirmarlos con el establecimiento. Los horarios encontrados no son consistentes, por lo que la web invita a consultarlos. La galería comienza vacía deliberadamente: sube fotografías propias o autorizadas.

La carta y 185 fotografías de productos se importaron de Qamarero el 16 de diciembre de 2026 con autorización del propietario; ocho productos no tenían fotografía en la fuente. Conviene revisar precios, disponibilidad, eventos estacionales y alérgenos antes de utilizarla: por ejemplo, la fuente muestra 25 € para el «Menú navidad 1», pero su descripción indica 35 €, por lo que figura como precio pendiente de confirmación. Los vinos se muestran con sus precios de copa y botella consultados en sus opciones. La web no ofrece información de alérgenos; consulta siempre al personal.

Para inspirar el tono se consultaron [Tripadvisor](https://www.tripadvisor.com.ar/Attraction_Review-g562644-d8747894-Reviews-La_Corrala_Escondida_coctel_cafe-Alcala_De_Henares.html) y [una recopilación de opiniones](https://bebidassingulares.es/madrid/alcala-de-henares/la-corrala-escondida-coctel-cafe/). Se mencionan positivamente el entorno, el ambiente y los cócteles; también aparecen críticas sobre cócteles, atención y ventilación. No se han reproducido reseñas ni incorporado imágenes de terceros.

## Vista local

Desde esta carpeta ejecuta `python -m http.server 8000` y abre `http://localhost:8000/`. Abrir directamente `index.html` como archivo puede impedir la carga de `data.json`. El editor necesita una copia publicada del repositorio y una credencial válida para conectarse.
