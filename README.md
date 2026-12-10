# Daniel Valderrama — Portafolio

Sitio estático (HTML + CSS + JS, sin dependencias): diseño de producto, CAD, render y prototipado.

## Cómo editarlo
- **Programas / logos**: arreglo `TOOLS` en `script.js`. Los logos se cargan desde Simple Icons y Devicon; si alguno no existe se muestran las letras de `abbr`.
- **Textos, foto, correo y redes**: busca los comentarios `✏️` en `index.html`.
- **Colores y tipografías**: variables en `:root` de `styles.css` (estilo galería en blanco y negro).
- **Anillo 3D del inicio**: `hero3d.js` (Three.js desde CDN). Ahí cambias material, tamaño o forma del anillo y el diamante.

## Spotify
La sección muestra tu perfil y tus playlists públicas con el reproductor oficial de Spotify.
- **Manual (ya configurado):** edita `SPOTIFY.playlists` en `script.js` y pega los links de las playlists.
- **Automático (opcional):** crea una app en https://developer.spotify.com/dashboard y en GitHub ve a
  Settings → Secrets and variables → Actions y agrega `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`
  y `SPOTIFY_USER_ID` (`31nuzssd2dgy67ln4sc6nyulpism`). La Action `Actualizar Spotify` crea
  `spotify.json` cada día y el sitio lo usa en lugar de la lista manual, así las playlists nuevas aparecen solas.

Tip: agrega `?noloader` a la URL para saltar la intro mientras editas.

## Publicar con GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `/ (root)`.
