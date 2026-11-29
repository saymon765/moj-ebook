const oferta = window.ofertaJDG || {};
const polaInformacji = {
  sprzedawca: "Dane sprzedawcy",
  kontakt: "Kontakt",
  regulamin: "Regulamin sklepu",
  prywatnosc: "Polityka prywatności",
  konsument: "Prawa konsumenta",
};

function bezpiecznyAdres(wartosc) {
  try {
    const adres = new URL(wartosc);
    return adres.protocol === "https:" ? adres.href : "";
  } catch {
    return "";
  }
}

const koszyk = bezpiecznyAdres(oferta.koszyk);
const dostawa = typeof oferta.dostawa === "string" ? oferta.dostawa.trim() : "";
const cenaPoprawna = Number.isFinite(oferta.cenaPLN) && oferta.cenaPLN > 0;
const informacje = Object.entries(polaInformacji);
const kompletInformacji = informacje.every(([pole]) => {
  return typeof oferta[pole] === "string" && oferta[pole].trim();
});
const sprzedazAktywna = koszyk && cenaPoprawna && dostawa && kompletInformacji;

for (const [pole, etykieta] of informacje) {
  const wartosc = typeof oferta[pole] === "string" ? oferta[pole].trim() : "";
  if (!wartosc) continue;
  const element = document.querySelector(`[data-field="${pole}"]`);
  const adres = bezpiecznyAdres(wartosc);
  if (adres) {
    const link = document.createElement("a");
    link.href = adres;
    link.textContent = etykieta;
    element.replaceChildren(link);
  } else {
    element.textContent = `${etykieta} — ${wartosc}`;
  }
}

if (cenaPoprawna) {
  document.querySelector("#cena").textContent = new Intl.NumberFormat("pl-PL", {
    style: "currency", currency: "PLN",
  }).format(oferta.cenaPLN);
}

const przyciskKup = document.querySelector("#kup");
const demo = document.querySelector("#demo");

if (sprzedazAktywna) {
  document.querySelector("#dostawa").textContent = dostawa;
  document.querySelector("#faq-dostawa").textContent = dostawa;
  const link = document.createElement("a");
  link.className = przyciskKup.className;
  link.href = koszyk;
  link.textContent = przyciskKup.textContent;
  przyciskKup.replaceWith(link);
} else {
  przyciskKup.addEventListener("click", () => demo.showModal());
  demo.querySelector("a").addEventListener("click", () => demo.close());
}

const podglad = document.querySelector("#podglad");
const obraz = document.querySelector("#strona-pdf");
for (const link of document.querySelectorAll("[data-preview]")) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const podpis = link.querySelector("span").textContent.trim();
    document.querySelector("#podglad-tytul").textContent = podpis;
    obraz.alt = `Strona z e-booka — ${podpis}`;
    obraz.src = link.href;
    podglad.showModal();
    podglad.scrollTop = 0;
  });
}

for (const okno of [podglad, demo]) {
  okno.addEventListener("click", (event) => {
    if (event.target !== okno) return;
    const ramka = okno.getBoundingClientRect();
    if (event.clientX < ramka.left || event.clientX > ramka.right ||
        event.clientY < ramka.top || event.clientY > ramka.bottom) okno.close();
  });
}

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const obserwator = new IntersectionObserver((wpisy) => {
    for (const wpis of wpisy) {
      if (!wpis.isIntersecting) continue;
      wpis.target.classList.add("reveal");
      obserwator.unobserve(wpis.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".cards article, .feature > *, .topics article, .samples a").forEach((element) => obserwator.observe(element));
}
