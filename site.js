const menu = document.getElementById("site-menu");
const menuButton = document.getElementById("menu-button");
const workspace = document.getElementById("workspace");
const mobile = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  workspace.classList.toggle("menu-closed", !open);
}

setMenu(!mobile.matches);
menuButton.hidden = false;
menuButton.addEventListener("click", () => setMenu(menu.hidden));
mobile.addEventListener("change", ({ matches }) => setMenu(!matches));

const search = document.getElementById("site-search");
const status = document.getElementById("search-status");
const entries = [...document.querySelectorAll("[data-page]")];
let searchIndex;

function normalise(text) {
  return text.toLocaleLowerCase("nl").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

document.getElementById("search-controls").hidden = false;
search.addEventListener("input", async () => {
  const query = search.value;
  const terms = normalise(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) {
    entries.forEach((entry) => { entry.hidden = false; });
    status.hidden = true;
    return;
  }
  if (!searchIndex) {
    searchIndex = fetch(search.dataset.index)
      .then((response) => response.ok ? response.json() : [])
      .then((pages) => new Map(pages.map((page) => [page.url, normalise(page.text)])))
      .catch(() => {
        searchIndex = undefined;
        return new Map();
      });
  }
  const index = await searchIndex;
  if (search.value !== query) return;
  for (const entry of entries) {
    const text = normalise(entry.textContent) + " " + (index.get(entry.dataset.page) || "");
    entry.hidden = !terms.every((term) => text.includes(term));
  }
  status.textContent = "Geen pagina’s gevonden.";
  status.hidden = entries.some((entry) => !entry.hidden);
});
