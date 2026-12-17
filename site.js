document.documentElement.classList.add("js");

const menu = document.getElementById("menu-button");
const navigation = document.getElementById("navigation");
menu.hidden = false;
menu.addEventListener("click", () => {
  const open = navigation.classList.toggle("is-open");
  menu.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".primary details a").forEach((link) => {
  link.addEventListener("click", () => link.closest("details").removeAttribute("open"));
});

const searchButton = document.getElementById("search-button");
const searchDialog = document.getElementById("search-dialog");
const queryField = document.getElementById("search-query");
const status = document.getElementById("search-status");
const results = document.getElementById("results");
let catalogue;

searchButton.hidden = false;
searchButton.addEventListener("click", () => {
  searchDialog.showModal();
  queryField.focus();
  if (!catalogue) {
    status.textContent = "Zoekindex laden…";
    catalogue = fetch("zoeken.json").then((response) => {
      if (!response.ok) throw new Error("Zoekindex niet beschikbaar");
      return response.json();
    });
  }
  showResults();
});
queryField.addEventListener("input", showResults);

function normalise(text) {
  return text.toLocaleLowerCase("nl").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

async function showResults() {
  results.replaceChildren();
  try {
    const pages = await catalogue;
    const terms = normalise(queryField.value.trim()).split(/\s+/).filter(Boolean);
    const matches = terms.length ? pages.filter((page) => {
      const searchable = normalise(page.title + " " + page.text);
      return terms.every((term) => searchable.includes(term));
    }) : [];
    status.textContent = terms.length ? matches.length + " resultaten." : "Vul een onderwerp of begrip in.";
    results.replaceChildren(...matches.map((page) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = page.url;
      link.textContent = page.title;
      item.append(link);
      return item;
    }));
  } catch {
    catalogue = undefined;
    status.textContent = "Zoeken is tijdelijk niet beschikbaar. Gebruik het menu om de cursuspagina’s te openen.";
  }
}
