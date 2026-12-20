(() => {
  "use strict";
  const url = new URL(location.href);
  const picker = document.getElementById("language");
  const options = Array.from(picker.options);
  const codes = Object.keys(pawfoilCopy);

  function languageFor(value) {
    const tag = String(value || "").trim().replaceAll("_", "-").toLowerCase();
    const exact = codes.find(code => code.toLowerCase() === tag);
    if (exact) return exact;
    const parts = tag.split("-");
    if (parts[0] === "zh") {
      if (parts.includes("hans")) return "zh-Hans";
      return parts.some(bit => ["hant", "hk", "tw", "mo"].includes(bit)) ? "zh-Hant" : "zh-Hans";
    }
    if (parts[0] === "pt") return "pt-BR";
    return codes.includes(parts[0]) ? parts[0] : null;
  }

  const requested = languageFor(url.searchParams.get("lang"));
  const languages = [...(navigator.languages || []), navigator.language];
  const lang = requested || languages.map(languageFor).find(Boolean) || "en";
  const strings = pawfoilCopy[lang];
  const page = document.body.dataset.page;
  document.documentElement.lang = lang;
  document.title = strings.brand + " · " + strings[page];
  document.querySelector('meta[name="description"]').content = page === "privacy"
    ? strings.privacyLead : strings.intro;
  document.querySelectorAll("[data-key]").forEach(element => {
    element.textContent = strings[element.dataset.key];
  });
  // Keep explicit overrides between pages. System mode stays automatic.
  document.querySelectorAll("[data-route]").forEach(link => {
    const target = new URL(link.href);
    if (requested) target.searchParams.set("lang", requested);
    // A local copy can be opened directly without a web server.
    if (target.protocol === "file:" && target.pathname.endsWith("/")) {
      target.pathname += "index.html";
    }
    link.href = target.href;
  });
  function showSelection() {
    picker.value = requested || "";
    document.getElementById("chosen").textContent = options.find(o => o.value === lang).textContent;
  }
  showSelection();
  picker.closest("label").hidden = false;
  window.addEventListener("pageshow", showSelection);
  picker.addEventListener("change", () => {
    const target = new URL(location.href);
    if (picker.value) target.searchParams.set("lang", picker.value);
    else target.searchParams.delete("lang");
    location.assign(target.href);
  });

  if (page !== "help") return;
  const badge = document.getElementById("badge");
  badge.alt = strings.artwork;
  function showSample() {
    badge.removeEventListener("error", showSample);
    badge.alt = strings.samplePhoto;
    badge.classList.add("sample-art");
    badge.src = "Cat.jpg";
  }
  // Use the resolved language from the catalogue, never a raw URL value.
  // Assign only the selected image, avoiding a second full artwork download.
  badge.addEventListener("error", showSample, { once: true });
  badge.src = lang === "zh-Hans" ? "badge.png" : "badge-" + lang + ".png";
  badge.hidden = false;

  const swap = document.getElementById("swap");
  const portrait = document.getElementById("portrait");
  let dog = false;
  swap.addEventListener("click", () => {
    dog = !dog;
    portrait.src = dog ? "Dog.jpg" : "Cat.jpg";
    document.getElementById("role").textContent = dog ? strings.dogJob : strings.catJob;
    document.getElementById("line").textContent = dog ? strings.dogQuote : strings.catQuote;
  });
  swap.hidden = false;
})();
