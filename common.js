/* Shared helpers, header and footer for World Car Atlas */
(function () {
  "use strict";
  const NOW = new Date().getFullYear();
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const initials = n => n.replace(/\(.*?\)/g, "").split(/[\s-]+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const badge = m => `<span class="badge" style="--h:${hue(m.id)}" aria-hidden="true">${esc(initials(m.n))}</span>`;
  const country = c => (COUNTRIES[c] || [c])[0];
  const years = (a, b) => b ? `${a}–${b}` : `${a}–today`;
  const activeIn = (m, y) => m.f <= y && (!m.d || m.d >= y);

  window.CA = { NOW, esc, hue, initials, badge, country, years, activeIn };

  // header and footer
  const page = document.body.dataset.page;
  const links = [["index.html", "catalogue", "Catalogue"], ["index.html?view=models", "models", "Models"], ["globe.html", "globe", "Globe"], ["parts.html", "parts", "Parts"], ["about.html", "about", "About"]];
  document.body.insertAdjacentHTML("afterbegin", `<header class="site"><a class="logo" href="index.html"><img src="logo.svg" alt="" width="54" height="32"> WORLD CAR <b>ATLAS</b></a>
    <nav>${links.map(([h, k, t]) => `<a class="nav-link${k === page ? " on" : ""}" href="${h}">${t}</a>`).join("")}</nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="site"><p>World Car Atlas · a free guide to car makes, models and parts. Brand names belong to their owners; this site is not linked to any carmaker.</p>
    <p>Dates and facts may contain mistakes. <a href="about.html">About this site</a></p></footer>`);
})();
