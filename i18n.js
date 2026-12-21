/*
  Choix de la langue et application des traductions.
  Ordre de priorité : ?lang=xx dans l'adresse, puis le dernier choix du visiteur, puis la langue du navigateur, puis le français.
  Les contenus (soins, tarifs, FAQ, fiches) traduits sont dans lang/xx.js → contenu ; ils remplacent ceux de donnees.js.
*/
(function () {
  const LANGUES = [
    { code: "fr", nom: "Français" },
    { code: "en", nom: "English" },
    { code: "es", nom: "Español" },
    { code: "pt", nom: "Português" },
    { code: "uk", nom: "Українська" },
    { code: "ar", nom: "العربية", dir: "rtl" }
  ].filter((l) => window.TRAD && TRAD[l.code]);

  const valide = (c) => c && TRAD[c] ? c : null;
  let stockee = null;
  try { stockee = localStorage.getItem("langue"); } catch (e) { /* navigation privée */ }
  const param = new URLSearchParams(location.search).get("lang");
  const nav = (navigator.language || "fr").slice(0, 2).toLowerCase();
  const code = valide(param) || valide(stockee) || valide(nav) || "fr";
  const L = TRAD[code], F = TRAD.fr;
  const infos = LANGUES.find((l) => l.code === code);
  window.LANGUE = code;

  // Normalisation commune (recherche et chatbot) : minuscules, sans accents latins ni voyelles brèves arabes
  window.normalise = (t) => String(t).toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

  const remplit = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  window.T = (k, vars) => {
    const v = L.ui && L.ui[k] != null && L.ui[k] !== "" ? L.ui[k] : F.ui[k];
    return Array.isArray(v) ? v : remplit(v == null ? "" : v, vars);
  };
  // Textes du chatbot : la langue choisie, avec les mots-clés français en plus (beaucoup de patients les connaissent)
  const fusion = (a, b) => [...new Set([...(a || []), ...(b || [])])];
  const chat = Object.assign({}, F.chat, L.chat || {});
  chat.mots = {};
  for (const k of Object.keys(F.chat.mots)) chat.mots[k] = code === "fr" ? F.chat.mots[k] : fusion(L.chat && L.chat.mots && L.chat.mots[k], F.chat.mots[k]);
  window.TC = (k, vars) => (typeof chat[k] === "string" ? remplit(chat[k], vars) : chat[k]);
  window.TC.mots = chat.mots;

  // Heures : « 9 h 30 » en français, « 9:30 » ailleurs
  window.fmtHeure = (p) => code === "fr"
    ? p.replace(/(^|-)0(\d)/g, "$1$2").replace("-", " – ").replace(/:/g, " h ").replace(/ h 00/g, " h")
    : (infos && infos.dir === "rtl" ? "\u2066" : "") + p.replace(/(^|-)0(\d)/g, "$1$2").replace("-", "–") + (infos && infos.dir === "rtl" ? "\u2069" : ""); // heures lues de gauche à droite en arabe

  // Contenus traduits
  const C = CENTRE, t = L.contenu;
  if (code !== "fr" && t) {
    for (const k of ["paiement", "accueilTous", "dimanche", "urgence", "arriverAvant"]) if (t[k]) C[k] = t[k];
    if (t.horairesNote) C.horairesNote = t.horairesNote;
    (t.acces || []).forEach((a, i) => C.acces[i] && Object.assign(C.acces[i], { titre: a.titre, texte: a.texte }));
    (t.equipe || []).forEach((m, i) => C.equipe[i] && Object.assign(C.equipe[i], { role: m.role, detail: m.detail }));
    C.soins.forEach((s) => { const x = t.soins && t.soins[s.id]; if (x) Object.assign(s, { nom: x.nom, resume: x.resume, detail: x.detail, mots: fusion(x.mots, s.mots) }); });
    if (Array.isArray(t.tarifs) && t.tarifs.length) C.tarifs = t.tarifs;
    (t.faq || []).forEach((f, i) => C.faq[i] && Object.assign(C.faq[i], { q: f.q, r: f.r, mots: fusion(f.mots, C.faq[i].mots) }));
    (C.guide || []).forEach((g) => { const x = t.guide && t.guide[g.id]; if (x) Object.assign(g, { categorie: x.categorie, terme: x.terme, quoi: x.quoi, deroulement: x.deroulement, apres: x.apres, remboursement: x.remboursement, mots: fusion(x.mots, g.mots) }); });
  }

  // Page : langue, sens d'écriture, textes fixes
  const html = document.documentElement;
  html.lang = code;
  html.dir = infos && infos.dir ? infos.dir : "ltr";
  document.title = T("titre");
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = T("description");
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = T(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = T(el.dataset.i18nHtml)));
  document.querySelectorAll("[data-i18n-attr]").forEach((el) =>
    el.dataset.i18nAttr.split(",").forEach((paire) => { const [attr, cle] = paire.split(":").map((s) => s.trim()); el.setAttribute(attr, T(cle)); }));
  const avert = document.getElementById("avert-trad");
  if (avert) { avert.textContent = code === "fr" ? "" : T("avertissementTraduction"); avert.hidden = code === "fr"; }

  // Polices adaptées à l'alphabet (cyrillique, arabe)
  const polices = { uk: "Noto+Sans:wght@400;700;800", ar: "Noto+Sans+Arabic:wght@400;700;800" };
  if (polices[code]) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${polices[code]}&display=swap`;
    document.head.appendChild(l);
  }

  // Sélecteur de langue
  const zone = document.getElementById("langues");
  if (zone && LANGUES.length > 1) {
    zone.innerHTML = `<label class="visuel-cache" for="choix-langue">${T("langue")}</label>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>
      <select id="choix-langue">${LANGUES.map((l) => `<option value="${l.code}" lang="${l.code}"${l.code === code ? " selected" : ""}>${l.nom}</option>`).join("")}</select>`;
    zone.querySelector("select").addEventListener("change", (e) => {
      const c = e.target.value;
      try { localStorage.setItem("langue", c); } catch (err) { /* rien */ }
      const u = new URL(location.href);
      if (c === "fr") u.searchParams.delete("lang"); else u.searchParams.set("lang", c);
      location.href = u.toString();
    });
  }
})();
