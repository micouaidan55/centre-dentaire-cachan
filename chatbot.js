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
  const norm = (t) => " " + t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9%]+/g, " ").trim() + " ";
  const trouve = (q, m) => { const k = norm(m).trim(); return k && (q.includes(" " + k + " ") || (k.length > 5 && q.includes(k))); };
  const contient = (q, mots) => mots.some((m) => trouve(q, m));
  // Score = longueur du mot-clé le plus long trouvé : « sans rendez-vous » l'emporte sur « rendez-vous »
  const score = (q, mots) => Math.max(0, ...mots.filter((m) => trouve(q, m)).map((m) => norm(m).trim().length));
  const meilleur = (q, liste) => { let best = null, bs = 0; for (const x of liste) { const sc = score(q, x.mots); if (sc > bs) { bs = sc; best = x; } } return [best, bs]; };

  const btnRdv = `<a class="btn btn--rdv" href="${C.doctolib}" target="_blank" rel="noopener">Prendre rendez-vous sur Doctolib</a>`;
  const btnTel = `<a class="btn btn--ligne" href="${telLien}">Appeler le ${echappe(C.telephone)}</a>`;
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const fmt = (p) => p.replace(/(^|-)0(\d)/g, "$1$2").replace("-", " – ").replace(/:/g, " h ").replace(/ h 00/g, " h");

  // Chaque intention : des mots-clés et une réponse (HTML). L'ordre compte : la première trouvée gagne.
  const intentions = [
    { mots: ["urgence", "urgent", "tres mal", "trop mal", "douleur", "abces", "gonfle", "gonflement", "joue", "cassee", "casse", "tombee", "fievre", "choc"],
      rep: () => `<p><strong>Une urgence ? Appelez-nous ou passez au centre, même si le planning est complet.</strong> Nous faisons toujours notre possible pour recevoir les personnes qui ont un vrai besoin urgent.</p>
        <p>${window.statutCentre ? echappe(window.statutCentre().texte) + "." : ""}</p>
        <p>${echappe(C.dimanche)} Le soir, le samedi ou un jour férié, ou si vous avez de la fièvre avec un gonflement important, composez le <a href="tel:15">15</a>.</p>${btnTel}` },
    { mots: ["bonjour", "salut", "bonsoir", "hello", "coucou"],
      rep: () => `<p>Bonjour ! Je peux vous renseigner sur les soins, les tarifs, les horaires, l'accès au centre ou la prise de rendez-vous. Que voulez-vous savoir ?</p>` },
    { mots: ["merci", "parfait", "super", "top", "genial"],
      rep: () => `<p>Avec plaisir. Bonne journée, et à bientôt au centre !</p>` },
    { mots: ["horaire", "horaires", "ouvert", "ouverte", "ouvre", "ferme", "fermeture", "heure", "quand", "samedi", "dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "aujourd hui", "demain"],
      rep: () => {
        const lignes = [1, 2, 3, 4, 5, 6, 0].map((j) => {
          const pl = C.horaires[j] || [];
          return `${JOURS[j][0].toUpperCase() + JOURS[j].slice(1)} : ${pl.length ? pl.map(fmt).join(", ") : ((C.horairesNote && C.horairesNote[j]) || "fermé").toLowerCase()}`;
        }).join("<br>");
        return `<p><strong>${echappe(window.statutCentre().texte)}.</strong></p><p>${lignes}</p><p>Toutes les consultations se font sur rendez-vous. ${echappe(C.dimanche)} ${echappe(C.urgence)}</p>`;
      } },
    { mots: ["adresse", "ou etes", "ou se trouve", "situe", "trouver", "venir", "acces", "acceder", "rer", "bus", "metro", "parking", "garer", "voiture", "itineraire", "plan", "carte", "fauteuil", "handicap", "pmr"],
      rep: () => `<p>Le centre est au <strong>${echappe(C.adresse)}</strong>.</p>
        <p>${C.acces.map((a) => `<strong>${echappe(a.titre)}</strong> : ${echappe(a.texte)}`).join("<br>")}</p>
        <a class="btn btn--ligne" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(C.adresse)}" target="_blank" rel="noopener">Ouvrir l'itinéraire</a>` },
    { mots: ["telephone", "numero", "appeler", "joindre", "contacter", "contact", "mail", "email"],
      rep: () => `<p>Vous pouvez nous joindre au <strong>${echappe(C.telephone)}</strong> pendant les heures d'ouverture, ou écrire à ${echappe(C.email)}.</p>${btnTel}` },
    { mots: ["dentiste", "dentistes", "praticien", "praticiens", "docteur", "dr", "equipe", "medecin", "qui", "femme", "homme"],
      rep: (q) => {
        const nomme = C.equipe.filter((m) => norm(m.nom).split(" ").some((p) => p.length > 2 && p !== "dr" && q.includes(" " + p + " ")));
        const liste = nomme.length ? nomme : C.equipe;
        return `<p>${nomme.length ? "" : "L'équipe compte " + C.equipe.length + " praticiens :"}</p><p>${liste.map((m) => `<strong>${echappe(m.nom)}</strong>, ${echappe(m.role.toLowerCase())}. ${echappe(m.detail)}${m.langues ? " Parle : " + echappe(m.langues) + "." : ""}`).join("<br><br>")}</p>${btnRdv}`;
      } }
  ];

  function repondre(texte) {
    const q = norm(texte);

    // 1. Urgence et intentions simples
    const urgente = intentions[0];
    if (contient(q, urgente.mots)) return urgente.rep(q);

    // 2. Tarif d'un acte précis ou des tarifs en général
    const demandePrix = contient(q, ["prix", "tarif", "tarifs", "cout", "coute", "combien", "cher", "euros", "honoraires"]);
    if (demandePrix) {
      const soin = C.soins.find((s) => contient(q, s.mots));
      const lignes = C.tarifs.flatMap((g) => g.lignes);
      const cibles = soin ? lignes.filter(([acte]) => soin.mots.some((m) => norm(acte).includes(norm(m).trim().slice(0, 6)))) : [];
      if (cibles.length) {
        return `<p>${cibles.map(([a, p, r]) => `<strong>${echappe(a)}</strong> : ${echappe(p)} (${echappe(r.toLowerCase())})`).join("<br>")}</p><p>Ce sont des tarifs indicatifs : le montant exact vous est annoncé avant le soin, avec un devis gratuit pour les prothèses et implants.</p>`;
      }
      return `<p>Quelques repères :</p><p>${C.tarifs.map((g) => `<strong>${echappe(g.groupe)}</strong><br>${g.lignes.map(([a, p]) => `${echappe(a)} : ${echappe(p)}`).join("<br>")}`).join("<br><br>")}</p><p>Le centre pratique le tiers payant. <a href="#tarifs">Voir tous les tarifs</a></p>`;
    }

    // 3. FAQ (rendez-vous, mutuelle, peur, devis…)
    //    Une demande de rendez-vous passe avant le soin cité ; sinon le soin cité passe avant la FAQ.
    const [faq, sf] = meilleur(q, C.faq);
    const veutRdv = faq === C.faq[0];
    // 4. Soins
    const [soin, ss] = meilleur(q, C.soins);
    // 4 bis. Explication d'un soin (guide) : « c'est quoi une couronne ? », « comment se passe une dévitalisation ? »
    const explicatif = contient(q, ["c est quoi", "qu est ce", "quest ce", "definition", "explique", "expliquer", "explication", "comment se passe", "consiste", "deroule", "deroulement", "fait mal", "douloureux", "combien de temps", "duree", "apres", "c est grave", "ca sert"]);
    const [fiche, gs] = C.guide ? meilleur(q, C.guide) : [null, 0];
    if (fiche && !veutRdv && (explicatif || gs > Math.max(ss, sf))) {
      return `<p><strong>${echappe(fiche.terme)}</strong></p><p>${echappe(fiche.quoi)}</p><p><strong>Comment ça se passe :</strong> ${echappe(fiche.deroulement)}</p><p><strong>Remboursement :</strong> ${echappe(fiche.remboursement)}</p><p><a href="#fiche-${fiche.id}">Lire la fiche complète</a></p>`;
    }
    if (soin && !(veutRdv || (sf && sf >= ss))) return `<p><strong>${echappe(soin.nom)}</strong></p><p>${echappe(soin.detail)}</p>${btnRdv}`;
    if (faq) return `<p>${echappe(faq.r)}</p>${veutRdv ? btnRdv : ""}`;

    // 5. Autres intentions
    for (const it of intentions.slice(1)) if (contient(q, it.mots)) return it.rep(q);

    // 6. Questions sur un soin non proposé ou hors sujet
    return `<p>Je n'ai pas la réponse à cette question. L'accueil du centre pourra vous renseigner.</p>
      <p>Je peux aussi vous parler des soins, des tarifs, des horaires ou de l'accès, ou vous expliquer un soin (couronne, pulpectomie, implant…).</p>${btnTel}`;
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
    const ecrit = ajoute("L'assistant écrit…", "bot");
    ecrit.classList.add("msg--ecrit");
    setTimeout(() => { ecrit.classList.remove("msg--ecrit"); ecrit.innerHTML = repondre(texte); fil.scrollTop = fil.scrollHeight; }, 450);
  }

  const suggestions = ["Êtes-vous ouverts ?", "J'ai une urgence", "Soins des gencives", "Prix d'un détartrage", "Gouttières Invisalign", "C'est quoi une couronne ?", "Acceptez-vous la CMU et l'AME ?", "Comment venir ?", "Prendre rendez-vous"];
  puces.innerHTML = suggestions.map((s) => `<button type="button">${s}</button>`).join("");
  puces.addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") demande(e.target.textContent); });

  form.addEventListener("submit", (e) => { e.preventDefault(); demande(champ.value); champ.value = ""; });

  let premiere = true;
  function ouvre() {
    chat.hidden = false;
    bulle.setAttribute("aria-expanded", "true");
    if (premiere) {
      ajoute(`<p>Bonjour, je suis l'assistant du ${echappe(C.nom)}. Posez votre question ou choisissez un sujet ci-dessous.</p><p>Je ne donne pas d'avis médical : en cas de douleur forte, appelez-nous.</p>`, "bot");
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
