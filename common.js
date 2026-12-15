/* Shared helpers, header and footer for World Car Atlas */
(function () {
  "use strict";
  const NOW = new Date().getFullYear();
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const initials = n => n.replace(/\(.*?\)/g, "").split(/[\s-]+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const badge = m => `<span class="badge" style="--h:${hue(m.id)}" aria-hidden="true">${esc(initials(m.n))}</span>`;
  const country = c => (COUNTRIES[c] || [c])[0];
  const years = (a, b) => !a ? (b ? `until ${b}` : "dates not recorded") : b ? `${a}–${b}` : `${a}–today`;
  const activeIn = (m, y) => !!m.f && m.f <= y && (!m.d || m.d >= y);

  window.CA = { NOW, esc, hue, initials, badge, country, years, activeIn };

  // header and footer
  const page = document.body.dataset.page;
  const links = [["index.html", "catalogue", "Catalogue"], ["index.html?view=models", "models", "Models"], ["globe.html", "globe", "Globe"], ["compare.html", "compare", "Compare & race"], ["roadtrips.html", "roads", "Road trips"], ["famous.html", "famous", "Famous cars"], ["vehicles.html", "vehicles", "Motorcycles"], ["motorsport.html", "motorsport", "Motorsport"], ["parts.html", "parts", "Parts"], ["history.html", "history", "History"], ["about.html", "about", "About"]];
  document.body.insertAdjacentHTML("afterbegin", `<header class="site"><a class="logo" href="index.html"><img src="logo.svg" alt="" width="56" height="40"> WORLD CAR <b>ATLAS</b></a>
    <nav>${links.map(([h, k, t]) => `<a class="nav-link${k === page ? " on" : ""}" href="${h}">${t}</a>`).join("")}</nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="site"><div class="fgrid">
    <div><a class="logo" href="index.html"><img src="logo.svg" alt="" width="56" height="40"> WORLD CAR <b>ATLAS</b></a><p>A free guide to the world's car makes, models, engines and parts.</p></div>
    <div><h4>Explore</h4><a href="index.html">Catalogue</a><a href="index.html?view=models">Models</a><a href="index.html?view=models&scope=all">Every model</a><a href="globe.html">Globe</a><a href="compare.html">Compare &amp; race</a><a href="roadtrips.html">Road trips</a><a href="famous.html">Famous cars</a><a href="vehicles.html">Motorcycles</a><a href="https://world-transport-atlas.vercel.app/">Planes, trains and ships</a><a href="motorsport.html">Motorsport and roads</a></div>
    <div><h4>Learn</h4><a href="parts.html">Parts guide</a><a href="parts.html#tyres">Tyres</a><a href="parts.html#lights">Warning lights</a><a href="parts.html#maintenance">Maintenance</a><a href="history.html">History</a></div>
    <div><h4>Site</h4><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy Policy</a><a href="https://www.wikidata.org" target="_blank" rel="noopener">Model data: Wikidata</a></div></div>
    <p class="legal">Brand names belong to their owners; this site is not linked to any carmaker. Dates and facts may contain mistakes. Car photos come from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> and Wikipedia under their authors' free licences; hover over a photo to see its file name, and find the author and licence on its Commons page.</p></footer>`);
})();
