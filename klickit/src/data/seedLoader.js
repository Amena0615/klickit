// Loads a JSON seed file from data/seed/ in the browser.
// The path is worked out from this file's own location, so it works
// from index.html and from pages inside portals/.

export async function loadSeedFromWeb(name) {
  const url = new URL(`../../data/seed/${name}.json`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load seed file ${name}.json (${response.status})`);
  }
  return response.json();
}
