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

const listaInformacji = document.querySelector("#informacje");
for (const [pole, etykieta] of Object.entries(polaInformacji)) {
  const wartosc = typeof oferta[pole] === "string" ? oferta[pole].trim() : "";
  if (!wartosc) continue;
  const element = document.createElement("li");
  const adres = bezpiecznyAdres(wartosc);
  if (adres) {
    const link = document.createElement("a");
    link.href = adres;
    link.textContent = etykieta;
    element.replaceChildren(link);
  } else {
    element.textContent = `${etykieta} — ${wartosc}`;
  }
  listaInformacji.append(element);
}
listaInformacji.parentElement.hidden = listaInformacji.childElementCount === 0;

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

podglad.addEventListener("click", (event) => {
  if (event.target !== podglad) return;
  const ramka = podglad.getBoundingClientRect();
  if (event.clientX < ramka.left || event.clientX > ramka.right ||
      event.clientY < ramka.top || event.clientY > ramka.bottom) podglad.close();
});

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
