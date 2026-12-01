/* Groups the header tabs into a few tidy drop-down menus, and adds a back-to-top button.
   Existing links and buttons are moved (not copied), so their click handlers keep working. */
(function () {
  "use strict";
  const SETS = {
    money: [["💰", "Money", ["catalogue", "globe.html", "calculator", "commemorative.html", "other", "fictional.html"]],
      ["🥇", "Gold & finance", ["metals.html", "crypto.html", "finance.html"]],
      ["📚", "Learn", ["security", "marked", "making", "articles.html"]]],
    cars: [["🚗", "Cars", ["index.html", "index.html?view=models", "globe.html", "compare.html", "famous.html"]],
      ["🚀", "Vehicles", ["vehicles.html", "space.html", "motorsport.html", "roadtrips.html"]],
      ["🔧", "Learn", ["parts.html", "history.html"]]]
  };
  const me = document.currentScript, site = me && me.dataset.site;
  function build() {
    const nav = document.querySelector("header nav"), G = SETS[site];
    if (!nav || !G || nav.querySelector(".ng")) return;
    const key = el => el.dataset.v || (el.getAttribute("href") || "").replace(/^index\.html#/, "");
    const items = [...nav.children];
    const frag = document.createDocumentFragment();
    G.forEach(([ico, name, keys]) => {
      const mine = keys.map(k => items.find(el => key(el) === k)).filter(Boolean);
      if (!mine.length) return;
      const g = document.createElement("div"); g.className = "ng";
      g.innerHTML = `<span class="ng-h" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false">${ico} ${name} <i>▾</i></span><div class="ng-m"></div>`;
      mine.forEach(el => g.lastChild.appendChild(el));
      frag.appendChild(g);
    });
    nav.insertBefore(frag, nav.firstChild);
    // keep any loose items (About, links added by other scripts) after the menus
    [...nav.children].filter(el => !el.classList.contains("ng")).forEach(el => nav.appendChild(el));
    const closeAll = except => nav.querySelectorAll(".ng.open").forEach(g => { if (g !== except) { g.classList.remove("open"); g.firstChild.setAttribute("aria-expanded", "false"); } });
    nav.addEventListener("click", e => {
      const h = e.target.closest(".ng-h");
      if (h) { const g = h.parentNode, o = !g.classList.contains("open"); closeAll(g); g.classList.toggle("open", o); h.setAttribute("aria-expanded", String(o)); return; }
      if (e.target.closest(".ng-m")) closeAll();
    });
    nav.addEventListener("keydown", e => { const h = e.target.closest(".ng-h"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); h.click(); } if (e.key === "Escape") closeAll(); });
    document.addEventListener("click", e => { if (!e.target.closest("header nav")) closeAll(); });
  }
  function totop() {
    if (document.getElementById("totop")) return;
    document.body.insertAdjacentHTML("beforeend", `<button type="button" class="totop" id="totop" aria-label="Back to top" hidden>↑</button>`);
    const t = document.getElementById("totop");
    t.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
    window.addEventListener("scroll", () => { t.hidden = window.scrollY < 900; }, { passive: true });
  }
  const css = `header nav .ng{position:relative}
header nav .ng-h{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;border:1px solid transparent;color:inherit;opacity:.85;font-weight:600;font-size:14px;cursor:pointer;user-select:none;white-space:nowrap}
header nav .ng-h i{font-style:normal;font-size:10px;opacity:.7;transition:transform .15s}
header nav .ng:hover .ng-h,header nav .ng.open .ng-h{opacity:1;background:rgba(255,255,255,.07)}
header nav .ng:has(.on) .ng-h{opacity:1;border-color:currentColor}
header nav .ng.open .ng-h i{transform:rotate(180deg)}
header nav .ng-m{display:none;position:absolute;top:calc(100% + 6px);left:0;z-index:60;min-width:220px;padding:8px;border-radius:14px;background:#111827;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px rgba(0,0,0,.45);flex-direction:column;gap:2px}
header nav .ng-m::before{content:"";position:absolute;left:0;right:0;top:-8px;height:8px}
header nav .ng.open .ng-m{display:flex}
@media (hover:hover){header nav .ng:hover .ng-m{display:flex}}
header nav .ng-m>a,header nav .ng-m>button{display:block;width:100%;text-align:left;border:0;border-radius:9px;padding:9px 12px;margin:0;background:transparent;white-space:nowrap}
header nav .ng-m>a:hover,header nav .ng-m>button:hover{background:rgba(255,255,255,.08)}
@media (max-width:640px){header nav,header.site nav{flex-wrap:wrap!important;overflow:visible!important}header nav .ng-m{position:fixed;left:16px;right:16px;top:auto;min-width:0}}
.totop{position:fixed;left:18px;bottom:18px;z-index:70;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#111827;color:#fff;font-size:18px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.totop:hover{border-color:currentColor}`;
  document.head.insertAdjacentHTML("beforeend", `<style id="ng-css">${css}</style>`);
  const go = () => { build(); totop(); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
