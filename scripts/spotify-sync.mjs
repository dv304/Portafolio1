// Descarga tu perfil y tus playlists públicas de Spotify y las guarda en spotify.json.
// Lo ejecuta la GitHub Action (.github/workflows/spotify.yml) una vez al día.
// Necesita estas variables (guárdalas como "Secrets" del repositorio en GitHub):
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET  → de https://developer.spotify.com/dashboard
//   SPOTIFY_USER_ID                           → el código que sale en el link de tu perfil
import { writeFile } from "node:fs/promises";

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_USER_ID: user } = process.env;
if (!id || !secret || !user) {
  console.error("Faltan SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET o SPOTIFY_USER_ID");
  process.exit(1);
}

const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
  method: "POST",
  headers: {
    Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
    "Content-Type": "application/x-www-form-urlencoded",
  },
  body: "grant_type=client_credentials",
});
if (!tokenRes.ok) throw new Error(`Token: ${tokenRes.status} ${await tokenRes.text()}`);
const { access_token } = await tokenRes.json();

const api = async (url) => {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${access_token}` } });
  if (!r.ok) throw new Error(`${url}: ${r.status} ${await r.text()}`);
  return r.json();
};

const profile = await api(`https://api.spotify.com/v1/users/${encodeURIComponent(user)}`);

const playlists = [];
let next = `https://api.spotify.com/v1/users/${encodeURIComponent(user)}/playlists?limit=50`;
while (next) {
  const page = await api(next);
  for (const p of page.items) {
    if (!p || p.public === false || p.owner?.id !== user) continue; // solo las tuyas y públicas
    playlists.push({
      id: p.id,
      name: p.name,
      url: p.external_urls?.spotify,
      image: p.images?.[0]?.url || "",
      tracks: p.tracks?.total ?? null,
    });
  }
  next = page.next;
}

const out = {
  name: profile.display_name || user,
  profileUrl: profile.external_urls?.spotify || `https://open.spotify.com/user/${user}`,
  image: profile.images?.[0]?.url || "",
  followers: profile.followers?.total ?? null,
  playlists,
  updatedAt: new Date().toISOString(),
};

await writeFile("spotify.json", JSON.stringify(out, null, 2) + "\n");
console.log(`OK: ${playlists.length} playlists públicas de ${out.name}`);
