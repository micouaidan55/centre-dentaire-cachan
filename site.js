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
        <a class="lien" href="${C.doctolib}" target="_blank" rel="noopener">Prendre rendez-vous pour ce soin</a></div>
    </details>`).join("");

  // Équipe (photo si présente, sinon initiales)
  $("#liste-equipe").innerHTML = C.equipe.map((m) => {
    const init = m.nom.replace(/^Dr\.?\s*/, "").split(" ").map((x) => x[0]).join("").slice(0, 2);
    return `<li class="membre">
      <div class="membre__photo"><img src="${m.photo}" alt="Portrait de ${echappe(m.nom)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'membre__initiales',textContent:'${init}'}))"></div>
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
  const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const ordre = [1, 2, 3, 4, 5, 6, 0];
  const fmt = (p) => p.replace(/(^|-)0(\d)/g, "$1$2").replace("-", " – ").replace(/:/g, " h ").replace(/ h 00/g, " h");
  const maintenant = new Date();
  const aujourd = maintenant.getDay();
  $("#horaires tbody").innerHTML = ordre.map((j) => {
    const pl = C.horaires[j] || [];
    return `<tr class="${j === aujourd ? "aujourdhui" : ""}"><th scope="row">${JOURS[j]}</th><td>${pl.length ? pl.map(fmt).join(", ") : "Fermé"}</td></tr>`;
  }).join("");

  function statut(d) {
    const min = d.getHours() * 60 + d.getMinutes();
    const enMin = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
    for (const p of C.horaires[d.getDay()] || []) {
      const [deb, fin] = p.split("-");
      if (min >= enMin(deb) && min < enMin(fin)) return { ouvert: true, texte: `Ouvert maintenant, jusqu'à ${fmt(fin)}` };
      if (min < enMin(deb)) return { ouvert: false, texte: `Fermé, ouvre aujourd'hui à ${fmt(deb)}` };
    }
    for (let i = 1; i <= 7; i++) {
      const j = (d.getDay() + i) % 7;
      const pl = C.horaires[j] || [];
      if (pl.length) return { ouvert: false, texte: `Fermé, ouvre ${i === 1 ? "demain" : JOURS[j].toLowerCase()} à ${fmt(pl[0].split("-")[0])}` };
    }
    return { ouvert: false, texte: "Fermé" };
  }
  window.statutCentre = () => statut(new Date());
  const st = statut(maintenant);
  const el = $("#statut");
  el.textContent = st.texte;
  el.classList.add(st.ouvert ? "ouvert" : "ferme");

  // Carte (OpenStreetMap via Leaflet, sans clé). Repli si hors ligne.
  const carte = $("#carte");
  if (window.L) {
    const map = L.map(carte, { scrollWheelZoom: false }).setView([C.lat, C.lon], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    L.marker([C.lat, C.lon]).addTo(map).bindPopup(`<strong>${echappe(C.nom)}</strong><br>${echappe(C.adresse)}`).openPopup();
  } else {
    carte.innerHTML = `<div class="carte__secours"><p>La carte n'a pas pu se charger.<br><a class="lien" href="${itineraire}" target="_blank" rel="noopener">Voir l'adresse sur Google Maps</a></p></div>`;
  }

  $("#mentions").addEventListener("click", (e) => { e.preventDefault(); document.getElementById("mentions-dialog").showModal(); });
})();
