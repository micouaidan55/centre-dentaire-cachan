(function () {
  const C = CENTRE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const echappe = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const telLien = "tel:" + C.telephone.replace(/\s/g, "").replace(/^0/, "+33");
  const itineraire = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(C.adresse);

  // Liens partout dans la page
  $$(".js-doctolib").forEach((a) => (a.href = C.doctolib));
  $$(".js-tel").forEach((a) => { a.href = telLien; if (!a.textContent.trim()) a.textContent = C.telephone; });
  $$(".js-mail").forEach((a) => { a.href = "mailto:" + C.email; a.textContent = C.email; });
  $$(".js-itineraire").forEach((a) => (a.href = itineraire));
  $("#adresse").textContent = C.adresse;
  $("#pied-adresse").innerHTML = echappe(C.adresse) + "<br>" + echappe(C.telephone);
  $("#paiement").textContent = C.paiement + " " + C.arriverAvant;
  $("#acces").innerHTML = C.acces.map((a) => `<dt>${echappe(a.titre)}</dt><dd>${echappe(a.texte)}</dd>`).join("");

  // Soins
  $("#liste-soins").innerHTML = C.soins.map((s) => `
    <details class="soin${s.id === "urgences" ? " soin--urgence" : ""}" id="soin-${s.id}">
      <summary><h3>${echappe(s.nom)}</h3><p>${echappe(s.resume)}</p></summary>
      <div class="soin__detail"><p>${echappe(s.detail)}</p>
        ${(s.fiches || []).length && C.guide ? `<p class="soin__fiches">${echappe(T("enSavoirPlus"))} ${s.fiches.map((f) => C.guide.find((g) => g.id === f)).filter(Boolean).map((g) => `<a class="lien" href="#fiche-${g.id}">${echappe(g.terme)}</a>`).join(", ")}</p>` : ""}
        <a class="lien" href="${C.doctolib}" target="_blank" rel="noopener">${echappe(T("rdvSoin"))}</a></div>
    </details>`).join("");

  // Équipe (photo si présente, sinon initiales)
  $("#liste-equipe").innerHTML = C.equipe.map((m) => {
    const init = m.nom.replace(/^Dr\.?\s*/, "").split(" ").map((x) => x[0]).join("").slice(0, 2);
    return `<li class="membre">
      <div class="membre__photo"><img src="${m.photo}" alt="${echappe(T("portraitDe", { nom: m.nom }))}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'membre__initiales',textContent:'${init}'}))"></div>
      <h3>${echappe(m.nom)}</h3>
      <p class="membre__role">${echappe(m.role)}</p>
      <p>${echappe(m.detail)}</p>
      ${m.langues ? `<p class="membre__langues">Parle : ${echappe(m.langues)}</p>` : ""}
    </li>`;
  }).join("");

  // Tarifs
  $("#liste-tarifs").innerHTML = C.tarifs.map((g) => `
    <div><h3>${echappe(g.groupe)}</h3><table><tbody>
      ${g.lignes.map(([acte, prix, remb]) => `<tr><td>${echappe(acte)}<span class="rembourse">${echappe(remb)}</span></td><td>${echappe(prix)}</td></tr>`).join("")}
    </tbody></table></div>`).join("");

  // FAQ
  $("#liste-faq").innerHTML = C.faq.map((f) => `<details><summary>${echappe(f.q)}</summary><p>${echappe(f.r)}</p></details>`).join("");

  // Horaires + statut « ouvert maintenant »
  const JOURS = T("jours");
  const ordre = [1, 2, 3, 4, 5, 6, 0];
  const fmt = window.fmtHeure;
  const maintenant = new Date();
  const aujourd = maintenant.getDay();
  $("#horaires tbody").innerHTML = ordre.map((j) => {
    const pl = C.horaires[j] || [];
    return `<tr class="${j === aujourd ? "aujourdhui" : ""}"><th scope="row">${JOURS[j]}${j === aujourd ? ` <span class="aujourdhui__marque">${echappe(T("aujourdhui"))}</span>` : ""}</th><td>${pl.length ? pl.map(fmt).join(", ") : echappe((C.horairesNote && C.horairesNote[j]) || T("ferme"))}</td></tr>`;
  }).join("");

  function statut(d) {
    const min = d.getHours() * 60 + d.getMinutes();
    const enMin = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
    for (const p of C.horaires[d.getDay()] || []) {
      const [deb, fin] = p.split("-");
      if (min >= enMin(deb) && min < enMin(fin)) return { ouvert: true, texte: T("ouvertJusqua", { h: fmt(fin) }) };
      if (min < enMin(deb)) return { ouvert: false, texte: T("fermeOuvreAujourdhui", { h: fmt(deb) }) };
    }
    const note = C.horairesNote && C.horairesNote[d.getDay()];
    if (note && !(C.horaires[d.getDay()] || []).length) return { ouvert: false, rdv: true, texte: T("aujourdhuiNote", { note: note.toLowerCase() }) };
    for (let i = 1; i <= 7; i++) {
      const j = (d.getDay() + i) % 7;
      const pl = C.horaires[j] || [];
      if (pl.length) return { ouvert: false, texte: i === 1 ? T("fermeOuvreDemain", { h: fmt(pl[0].split("-")[0]) }) : T("fermeOuvreJour", { jour: JOURS[j].toLowerCase(), h: fmt(pl[0].split("-")[0]) }) };
    }
    return { ouvert: false, texte: T("ferme") };
  }
  window.statutCentre = () => statut(new Date());
  const st = statut(maintenant);
  const el = $("#statut");
  el.textContent = st.texte;
  el.classList.add(st.ouvert ? "ouvert" : st.rdv ? "sur-rdv" : "ferme");
  $("#accueil-tous").textContent = C.accueilTous;

  // Guide des soins : fiches groupées par catégorie + recherche
  const normalise = window.normalise;
  if (C.guide) {
    const cats = [...new Set(C.guide.map((g) => g.categorie))];
    // Deux colonnes fixes : chaque thème est placé une fois pour toutes (équilibré par nombre de fiches),
    // pour qu'ouvrir ou fermer une fiche ne fasse jamais changer un thème de colonne.
    const groupeHtml = (c) => `
      <div class="guide__groupe"><h3>${echappe(c)}</h3>
        ${C.guide.filter((g) => g.categorie === c).map((g) => `
        <details class="fiche" id="fiche-${g.id}" data-texte="${echappe(normalise([g.terme, ...g.mots, g.quoi].join(" ")))}">
          <summary>${echappe(g.terme)}</summary>
          <dl>
            <dt>${echappe(T("quoiT"))}</dt><dd>${echappe(g.quoi)}</dd>
            <dt>${echappe(T("deroulementT"))}</dt><dd>${echappe(g.deroulement)}</dd>
            <dt>${echappe(T("apresT"))}</dt><dd>${echappe(g.apres)}</dd>
            <dt>${echappe(T("remboursementT"))}</dt><dd>${echappe(g.remboursement)}</dd>
          </dl>
        </details>`).join("")}
      </div>`;
    const cols = [[], []], poids = [0, 0];
    cats.forEach((c) => { const n = C.guide.filter((g) => g.categorie === c).length + 1; const i = poids[0] <= poids[1] ? 0 : 1; cols[i].push(c); poids[i] += n; });
    $("#liste-guide").innerHTML = cols.map((col) => `<div class="guide__col">${col.map(groupeHtml).join("")}</div>`).join("");
    $("#guide-recherche").addEventListener("input", (e) => {
      const q = normalise(e.target.value.trim());
      let total = 0;
      $$(".guide__groupe").forEach((grp) => {
        let n = 0;
        $$(".fiche", grp).forEach((f) => { const ok = !q || f.dataset.texte.includes(q); f.hidden = !ok; f.open = false; if (ok) n++; });
        grp.hidden = n === 0; total += n;
      });
      // Ouvre la fiche dont le titre correspond le mieux
      if (q) { const vis = $$(".fiche").filter((f) => !f.hidden); const best = vis.find((f) => normalise(f.querySelector("summary").textContent).includes(q)) || vis[0]; if (best) best.open = true; }
      $("#guide-vide").hidden = total > 0;
    });
    // Un lien vers une fiche l'ouvre
    const ouvreFiche = () => { const f = location.hash.startsWith("#fiche-") && document.getElementById(location.hash.slice(1)); if (f) { f.hidden = false; f.parentElement.hidden = false; f.open = true; } };
    window.addEventListener("hashchange", ouvreFiche);
    ouvreFiche();
  }

  // Carte (OpenStreetMap via Leaflet, sans clé). Repli si hors ligne.
  const carte = $("#carte");
  if (window.L) {
    const map = L.map(carte, { scrollWheelZoom: false }).setView([C.lat, C.lon], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    L.marker([C.lat, C.lon]).addTo(map).bindPopup(`<strong>${echappe(C.nom)}</strong><br>${echappe(C.adresse)}`).openPopup();
  } else {
    carte.innerHTML = `<div class="carte__secours"><p>${echappe(T("carteErreur"))}<br><a class="lien" href="${itineraire}" target="_blank" rel="noopener">${echappe(T("carteLien"))}</a></p></div>`;
  }

  $("#mentions").addEventListener("click", (e) => { e.preventDefault(); document.getElementById("mentions-dialog").showModal(); });
})();
