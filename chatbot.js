/*
  Assistant du centre : répond à partir de donnees.js, sans serveur ni clé.
  Il ne donne jamais d'avis médical : il oriente vers le centre ou le 15.
*/
(function () {
  const C = CENTRE;
  const bulle = document.getElementById("bulle");
  const chat = document.getElementById("chat");
  const fil = document.getElementById("chat-fil");
  const puces = document.getElementById("chat-puces");
  const form = document.getElementById("chat-form");
  const champ = document.getElementById("chat-champ");
  const telLien = "tel:" + C.telephone.replace(/\s/g, "").replace(/^0/, "+33");
  const echappe = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Normalisation valable pour toutes les langues (latin, cyrillique, arabe)
  const norm = (t) => " " + window.normalise(t).replace(/[^\p{L}\p{N}%]+/gu, " ").trim() + " ";
  // Latin : mot entier, ou morceau de mot pour les mots longs (comme avant).
  // Autres alphabets : mot entier, mot précédé d'un article ou d'une préposition arabe (ال, و, ب, ل…),
  // ou début d'un mot dès 4 lettres (déclinaisons ukrainiennes, suffixes arabes).
  const PREFIXES = ["وال", "بال", "فال", "كال", "لل", "ال", "و", "ب", "ل", "ف"];
  const motsDe = (q) => q.trim().split(" ").flatMap((w) => [w, ...PREFIXES.filter((p) => w.startsWith(p) && w.length - p.length >= 2).map((p) => w.slice(p.length))]);
  const trouve = (q, m) => {
    const k = norm(m).trim();
    if (!k) return false;
    if (q.includes(" " + k + " ")) return true;
    if (!/[^\x00-\x7F]/.test(k)) return k.length > 5 && q.includes(k);
    if (k.includes(" ")) return k.length > 5 && q.includes(k);
    return motsDe(q).some((w) => w === k || (k.length >= 4 && w.startsWith(k)));
  };
  const contient = (q, mots) => mots.some((m) => trouve(q, m));
  // Score = longueur du mot-clé le plus long trouvé : « sans rendez-vous » l'emporte sur « rendez-vous »
  const score = (q, mots) => Math.max(0, ...mots.filter((m) => trouve(q, m)).map((m) => norm(m).trim().length));
  const meilleur = (q, liste) => { let best = null, bs = 0; for (const x of liste) { const sc = score(q, x.mots); if (sc > bs) { bs = sc; best = x; } } return [best, bs]; };

  const M = TC.mots;
  const DP = window.LANGUE === "fr" ? " : " : ": "; // espace avant les deux-points seulement en français
  const btnRdv = `<a class="btn btn--rdv" href="${C.doctolib}" target="_blank" rel="noopener">${echappe(TC("btnRdv"))}</a>`;
  const btnTel = `<a class="btn btn--ligne" href="${telLien}">${echappe(TC("btnTel", { tel: C.telephone }))}</a>`;
  const JOURS = T("jours");
  const fmt = window.fmtHeure;

  // Chaque intention : des mots-clés et une réponse (HTML). L'ordre compte : la première trouvée gagne.
  const intentions = [
    { mots: M.urgence,
      rep: () => `<p>${TC("urgence")}</p>
        <p>${window.statutCentre ? echappe(window.statutCentre().texte) + "." : ""}</p>
        <p>${echappe(C.dimanche)} ${TC("urgenceSoir")}</p>${btnTel}` },
    { mots: M.salut,
      rep: () => `<p>${echappe(TC("salut"))}</p>` },
    { mots: M.merci,
      rep: () => `<p>${echappe(TC("merci"))}</p>` },
    { mots: M.horaires,
      rep: () => {
        const lignes = [1, 2, 3, 4, 5, 6, 0].map((j) => {
          const pl = C.horaires[j] || [];
          return `${echappe(JOURS[j])}${DP}${pl.length ? pl.map(fmt).join(", ") : echappe(((C.horairesNote && C.horairesNote[j]) || T("ferme")).toLowerCase())}`;
        }).join("<br>");
        return `<p><strong>${echappe(window.statutCentre().texte)}.</strong></p><p>${lignes}</p><p>${echappe(TC("surRdv"))} ${echappe(C.dimanche)} ${echappe(C.urgence)}</p>`;
      } },
    { mots: M.adresse,
      rep: () => `<p>${TC("adresse", { adresse: echappe(C.adresse) })}</p>
        <p>${C.acces.map((a) => `<strong>${echappe(a.titre)}</strong>${DP}${echappe(a.texte)}`).join("<br>")}</p>
        <a class="btn btn--ligne" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(C.adresse)}" target="_blank" rel="noopener">${echappe(TC("itineraire"))}</a>` },
    { mots: M.contact,
      rep: () => `<p>${TC("contact", { tel: echappe(C.telephone), email: echappe(C.email) })}</p>${btnTel}` },
    { mots: M.equipe,
      rep: (q) => {
        const nomme = C.equipe.filter((m) => norm(m.nom).split(" ").some((p) => p.length > 2 && p !== "dr" && q.includes(" " + p + " ")));
        const liste = nomme.length ? nomme : C.equipe;
        return `<p>${nomme.length ? "" : echappe(TC("equipeIntro", { n: C.equipe.length }))}</p><p>${liste.map((m) => `<strong>${echappe(m.nom)}</strong>, ${echappe(m.role.toLowerCase())}. ${echappe(m.detail)}`).join("<br><br>")}</p>${btnRdv}`;
      } }
  ];

  function repondre(texte) {
    const q = norm(texte);

    // 1. Urgence et intentions simples
    const urgente = intentions[0];
    // Des gencives qui saignent relèvent de la parodontie, pas de l'urgence
    const gencives = C.soins.find((s) => s.id === "gencives");
    const parleGencives = gencives && score(q, gencives.mots) > 0;
    if (contient(q, urgente.mots) && !parleGencives) return urgente.rep(q);

    // 2. Tarif d'un acte précis ou des tarifs en général
    const demandePrix = contient(q, M.prix);
    if (demandePrix) {
      const soin = C.soins.find((s) => contient(q, s.mots));
      const lignes = C.tarifs.flatMap((g) => g.lignes);
      const cibles = soin ? lignes.filter(([acte]) => soin.mots.some((m) => norm(acte).includes(norm(m).trim().slice(0, 6)))) : [];
      if (cibles.length) {
        return `<p>${cibles.map(([a, p, r]) => `<strong>${echappe(a)}</strong>${DP}${echappe(p)} (${echappe(r.toLowerCase())})`).join("<br>")}</p><p>${echappe(TC("prixIndicatifs"))}</p>`;
      }
      return `<p>${echappe(TC("prixReperes"))}</p><p>${C.tarifs.map((g) => `<strong>${echappe(g.groupe)}</strong><br>${g.lignes.map(([a, p]) => `${echappe(a)}${DP}${echappe(p)}`).join("<br>")}`).join("<br><br>")}</p><p>${echappe(TC("prixTiers"))} <a href="#tarifs">${echappe(TC("voirTarifs"))}</a></p>`;
    }

    // 3. FAQ (rendez-vous, mutuelle, peur, devis…)
    //    Une demande de rendez-vous passe avant le soin cité ; sinon le soin cité passe avant la FAQ.
    const [faq, sf] = meilleur(q, C.faq);
    const veutRdv = faq === C.faq[0];
    // 4. Soins
    const [soin, ss] = meilleur(q, C.soins);
    // 4 bis. Explication d'un soin (guide) : « c'est quoi une couronne ? », « comment se passe une dévitalisation ? »
    const explicatif = contient(q, M.explicatif);
    const [fiche, gs] = C.guide ? meilleur(q, C.guide) : [null, 0];
    if (fiche && !veutRdv && (explicatif || gs > Math.max(ss, sf))) {
      return `<p><strong>${echappe(fiche.terme)}</strong></p><p>${echappe(fiche.quoi)}</p><p><strong>${echappe(TC("commentCaSePasse"))}</strong> ${echappe(fiche.deroulement)}</p><p><strong>${echappe(TC("remboursement"))}</strong> ${echappe(fiche.remboursement)}</p><p><a href="#fiche-${fiche.id}">${echappe(TC("ficheComplete"))}</a></p>`;
    }
    if (soin && !(veutRdv || (sf && sf >= ss))) return `<p><strong>${echappe(soin.nom)}</strong></p><p>${echappe(soin.detail)}</p>${btnRdv}`;
    if (faq) return `<p>${echappe(faq.r)}</p>${veutRdv ? btnRdv : ""}`;

    // 5. Autres intentions
    for (const it of intentions.slice(1)) if (contient(q, it.mots)) return it.rep(q);

    // 6. Questions sur un soin non proposé ou hors sujet
    return `${TC("inconnu")}${btnTel}`;
  }

  function ajoute(html, qui) {
    const d = document.createElement("div");
    d.className = "msg msg--" + qui;
    if (qui === "moi") d.textContent = html; else d.innerHTML = html;
    fil.appendChild(d);
    fil.scrollTop = fil.scrollHeight;
    return d;
  }

  function demande(texte) {
    texte = texte.trim();
    if (!texte) return;
    ajoute(texte, "moi");
    const ecrit = ajoute(echappe(TC("ecrit")), "bot");
    ecrit.classList.add("msg--ecrit");
    setTimeout(() => { ecrit.classList.remove("msg--ecrit"); ecrit.innerHTML = repondre(texte); fil.scrollTop = fil.scrollHeight; }, 450);
  }

  const suggestions = TC("suggestions");
  puces.innerHTML = suggestions.map((s) => `<button type="button">${echappe(s)}</button>`).join("");
  puces.addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") demande(e.target.textContent); });

  form.addEventListener("submit", (e) => { e.preventDefault(); demande(champ.value); champ.value = ""; });

  let premiere = true;
  function ouvre() {
    chat.hidden = false;
    bulle.setAttribute("aria-expanded", "true");
    if (premiere) {
      ajoute(TC("bienvenue", { nom: echappe(C.nom) }), "bot");
      premiere = false;
    }
    champ.focus();
  }
  function ferme() { chat.hidden = true; bulle.setAttribute("aria-expanded", "false"); bulle.focus(); }
  bulle.addEventListener("click", ouvre);
  document.getElementById("chat-fermer").addEventListener("click", ferme);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chat.hidden) ferme(); });

  window.assistantRepond = repondre; // pratique pour tester
})();
