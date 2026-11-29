/* Parts guide: clickable diagram, system filter and search */
(function () {
  "use strict";
  const { esc } = CA;
  const $ = s => document.querySelector(s);
  const POS = { cooling: [70, 175, "Cooling"], electrical: [118, 120, "Electrical"], engine: [205, 160, "Engine"], suspension: [170, 236, "Suspension"], drivetrain: [300, 168, "Drivetrain"],
    body: [450, 92, "Body"], ev: [425, 211, "EV battery"], fuel: [560, 170, "Fuel"], brakes: [630, 236, "Brakes"], exhaust: [735, 214, "Exhaust"] };
  const sys = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
  let pick = (location.hash || "").slice(1), q = "";
  if (!sys[pick]) pick = "";

  $("#hots").innerHTML = Object.entries(POS).map(([id, [x, y, l]], i) => `<g class="hot" data-s="${id}" tabindex="0" role="button" aria-label="${esc(sys[id].n)}">
    <circle class="dot" cx="${x}" cy="${y}" r="12" fill="${sys[id].color}" stroke="#0b0f17" stroke-width="3"/><text x="${x}" y="${y + 4}" text-anchor="middle">${i + 1}</text>
    <text class="lbl" x="${x}" y="${y - 20}" text-anchor="middle">${l}</text></g>`).join("");

  function hl(text) {
    const t = esc(text); if (!q) return t;
    return t.replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), m => `<mark>${m}</mark>`);
  }
  function render() {
    document.querySelectorAll(".hot").forEach(h => h.classList.toggle("on", h.dataset.s === pick));
    $("#systems").innerHTML = `<button type="button" class="sysbtn${pick ? "" : " on"}" data-s="" style="--c:var(--accent)"><i></i>All systems <span>${PARTS.length}</span></button>` +
      SYSTEMS.map(s => `<button type="button" class="sysbtn${s.id === pick ? " on" : ""}" data-s="${s.id}" style="--c:${s.color}"><i></i>${esc(s.n)} <span>${PARTS.filter(p => p.s === s.id).length}</span></button>`).join("");
    const ql = q.toLowerCase();
    const groups = SYSTEMS.filter(s => !pick || s.id === pick).map(s => ({ s, parts: PARTS.filter(p => p.s === s.id && (!ql || [p.n, p.what, p.life, p.signs].join(" ").toLowerCase().includes(ql))) })).filter(g => g.parts.length);
    $("#plist").innerHTML = groups.map(({ s, parts }) => `<div class="syshead" style="--c:${s.color}"><h2>${esc(s.n)}</h2><span class="muted">${esc(s.blurb)}</span></div>
      <div class="pgrid">${parts.map(p => `<article class="part" style="--c:${s.color}"><h3>${hl(p.n)}</h3><p>${hl(p.what)}</p>
        <dl><div><dt>How long it lasts</dt><dd>${hl(p.life)}</dd></div><div><dt>Warning signs</dt><dd>${hl(p.signs)}</dd></div></dl></article>`).join("")}</div>`).join("")
      || `<p class="muted" style="margin-top:20px">No part matches "${esc(q)}".</p>`;
  }
  function choose(s) { pick = pick === s ? "" : s; history.replaceState(null, "", pick ? "#" + pick : location.pathname); render(); }
  $("#hots").addEventListener("click", e => { const h = e.target.closest(".hot"); if (h) { choose(h.dataset.s); $("#systems").scrollIntoView({ behavior: "smooth", block: "start" }); } });
  $("#hots").addEventListener("keydown", e => { const h = e.target.closest(".hot"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(h.dataset.s); } });
  $("#systems").addEventListener("click", e => { const b = e.target.closest(".sysbtn"); if (b) { pick = b.dataset.s; history.replaceState(null, "", pick ? "#" + pick : location.pathname); render(); } });
  $("#q").addEventListener("input", e => { q = e.target.value.trim(); render(); });
  render();
})();
