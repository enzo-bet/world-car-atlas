/* Explore: browse lists from Wikidata (data-x-<kind>.js, index in data-x-index.js) with search, grouping, sorting and a detail window.
   The page sets window.XKINDS = { kind: [name, icon, colour, number label, number unit] } and has <div id="xp"></div>. */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const hue = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const commons = (f, w) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(f) + "?width=" + (w || 360);
  const yearTxt = y => y < 0 ? -y + " BC" : String(y);
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, "") + " billion" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + " million" : Math.round(n).toLocaleString("en");
  const first = s => (s || "").split("|")[0];
  const KS = window.XKINDS || {}, TY = window.XTYPES || {};
  const kinds = Object.keys(KS).filter(k => TY[k]);
  const root = document.getElementById("xp"); if (!root || !kinds.length) { if (root) root.innerHTML = "<p>Coming soon.</p>"; return; }
  const P = new URLSearchParams(location.search);
  let kind = kinds.includes(P.get("list")) ? P.get("list") : kinds[0], st = { q: "", by: "", v: "", sort: "s", limit: 48 };
  root.innerHTML = `<nav class="xp-tabs" id="xptabs"></nav>
    <div class="xp-bar"><input type="search" id="xpq" placeholder="Search…" aria-label="Search"><select id="xpby" aria-label="Group by"></select><select id="xpv" aria-label="Pick a group"></select>
      <select id="xpsort" aria-label="Sort"><option value="s">Best known first</option><option value="n">A to Z</option><option value="-y">Newest first</option><option value="y">Oldest first</option><option value="f">Biggest number first</option></select></div>
    <p class="xp-count" id="xpcount"></p><div class="xp-grid" id="xpgrid"></div><p style="text-align:center"><button type="button" class="xp-more" id="xpmore" hidden>Show more</button></p>
    <p class="xp-note">Lists from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> (entries with Wikipedia articles in several languages, best known first). Explanations from Wikipedia (CC BY-SA). Pictures from Wikimedia Commons under free licences.</p>
    <div class="xp-modal" id="xpm" hidden role="dialog" aria-modal="true"><div class="xp-panel"><button type="button" class="xp-close" aria-label="Close">×</button><div id="xpbody"></div></div></div>`;
  const $ = s => root.querySelector(s);
  const loaded = {};
  const load = k => loaded[k] || (loaded[k] = new Promise(ok => { const s = document.createElement("script"); s.src = "data-x-" + k + ".js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
  function fields(k) { const t = TY[k] || {}; return [...(t.f || []).map((f, i) => [f, 10 + i]), [t.person ? "Known for" : "Type", 9], [t.person ? "Country" : "Place", 8], [t.person ? "Birth decade" : "Decade", -1]]; }
  const val = (x, i) => i === -1 ? (x[2] ? String(Math.floor(x[2] / 10) * 10) + "s" : "") : (x[i] || "");
  function tabs() {
    $("#xptabs").innerHTML = kinds.map(k => `<button type="button" data-k="${k}" class="${k === kind ? "on" : ""}" style="--c:${KS[k][2]}">${KS[k][1]} ${esc(KS[k][0])} <small>${TY[k].count.toLocaleString("en")}</small></button>`).join("");
    const F = fields(kind); st.by = st.by && F.some(f => f[0] === st.by) ? st.by : F[0][0];
    $("#xpby").innerHTML = F.map(f => `<option${f[0] === st.by ? " selected" : ""}>${esc(f[0])}</option>`).join("");
    $("#xpsort").querySelector('option[value="f"]').hidden = !KS[kind][3];
  }
  function groups(L) {
    const i = fields(kind).find(f => f[0] === st.by)[1], tally = {};
    L.forEach(x => val(x, i).split("|").filter(Boolean).forEach(v => tally[v] = (tally[v] || 0) + 1));
    const G = Object.entries(tally).sort((a, b) => i === -1 ? b[0].localeCompare(a[0]) : b[1] - a[1]).slice(0, 250);
    $("#xpv").innerHTML = `<option value="">Any ${esc(st.by.toLowerCase())}</option>` + G.map(([v, n]) => `<option value="${esc(v)}"${v === st.v ? " selected" : ""}>${esc(v)} (${n})</option>`).join("");
  }
  function card(x, r) {
    const K = KS[kind], meta = [first(x[10]), first(x[8]), K[3] && x[7] ? fmt(x[7]) + (K[4] || "") : first(x[9])].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 2);
    return `<article class="xp-card" data-q="${x[1]}" tabindex="0" role="button" aria-label="${esc(x[0])}: more details"><div class="xp-pic" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(x[0])}</b>
      ${x[3] ? `<img src="${commons(x[3])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}${r ? `<i class="xp-rank">#${r}</i>` : ""}${x[2] ? `<i class="xp-yr">${yearTxt(x[2])}</i>` : ""}</div>
      <div class="xp-body"><h3>${esc(x[0])}</h3><p>${meta.map(esc).join(" · ") || "&nbsp;"}</p></div></article>`;
  }
  async function render() {
    $("#xpcount").textContent = "Loading…"; await load(kind);
    const all = (window.XDATA || {})[kind] || [], i = fields(kind).find(f => f[0] === st.by)[1], q = st.q.toLowerCase();
    groups(all);
    let L = all.map((x, n) => [x, n + 1]).filter(([x]) => (!st.v || val(x, i).split("|").includes(st.v)) && (!q || [x[0], ...x.slice(8)].join(" ").toLowerCase().includes(q)));
    if (st.sort === "n") L.sort((a, b) => a[0][0].localeCompare(b[0][0]));
    if (st.sort === "y") L = L.filter(([x]) => x[2]).sort((a, b) => a[0][2] - b[0][2]);
    if (st.sort === "-y") L = L.filter(([x]) => x[2]).sort((a, b) => b[0][2] - a[0][2]);
    if (st.sort === "f") L = L.filter(([x]) => x[7]).sort((a, b) => b[0][7] - a[0][7]);
    $("#xpcount").textContent = `${L.length.toLocaleString("en")} of ${all.length.toLocaleString("en")} ${KS[kind][0].toLowerCase()}`;
    $("#xpgrid").innerHTML = L.slice(0, st.limit).map(([x, r]) => card(x, st.sort === "s" && !st.v && !q ? r : 0)).join("") || "<p>Nothing matches.</p>";
    $("#xpmore").hidden = L.length <= st.limit;
    history.replaceState(null, "", "?list=" + kind);
  }
  function detail(x) {
    const t = TY[kind] || {}, K = KS[kind];
    const rows = fields(kind).filter(f => f[1] !== -1).map(([f, i]) => x[i] ? `<div class="xp-row"><span>${esc(f)}</span><div>${x[i].split("|").map(v => `<button type="button" class="xp-chip" data-by="${esc(f)}" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div></div>` : "").join("") +
      (x[2] ? `<div class="xp-row"><span>${t.person ? "Born" : "Year"}</span><div>${yearTxt(x[2])}</div></div>` : "") + (K[3] && x[7] ? `<div class="xp-row"><span>${esc(K[3])}</span><div><b>${fmt(x[7])}${esc(K[4] || "")}</b></div></div>` : "") +
      `<div class="xp-row"><span>Fame</span><div>Wikipedia articles in <b>${x[5]}</b> languages</div></div>`;
    const wiki = x[4] ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(x[4].replace(/ /g, "_")) : "";
    const site = /^https?:\/\//.test(x[6] || "") ? x[6] : "";
    $("#xpbody").innerHTML = `<div class="xp-dgrid"><div class="xp-pic big" style="--h:${hue(x[0])}"><span>${K[1]}</span><b>${esc(x[0])}</b>${x[3] ? `<img src="${commons(x[3], 640)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</div>
      <div><p class="xp-kick">${K[1]} ${esc(K[0])}</p><h2>${esc(x[0])}</h2><div class="xp-about" id="xpabout">${wiki ? "<p>Loading a short explanation…</p>" : ""}</div>${rows}
      <div class="xp-links">${site ? `<a href="${esc(site)}" target="_blank" rel="noopener">🌐 Official website</a>` : ""}${wiki ? `<a href="${wiki}" target="_blank" rel="noopener">📖 Wikipedia</a>` : ""}<a href="https://www.wikidata.org/wiki/Q${x[1]}" target="_blank" rel="noopener">🗂️ Wikidata</a></div>
      ${x[3] ? `<p class="xp-note">Picture: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[3])}" target="_blank" rel="noopener">${esc(x[3])}</a> (Wikimedia Commons)</p>` : ""}</div></div>`;
    $("#xpm").hidden = false; document.body.style.overflow = "hidden";
    if (wiki && window.WIKITEXT) WIKITEXT.render($("#xpabout"), "x-" + kind, x[1], wiki, x[4], () => $("#xpbody h2").textContent === x[0]); else if (wiki) fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(x[4].replace(/ /g, "_"))).then(r => r.ok ? r.json() : null).catch(() => null).then(s => {
      const d = $("#xpabout"); if (d && $("#xpbody h2").textContent === x[0]) d.innerHTML = s && s.extract ? `<p>${esc(s.extract)}</p><a href="${wiki}" target="_blank" rel="noopener">Read the full article →</a>` : ""; });
  }
  const close = () => { $("#xpm").hidden = true; document.body.style.overflow = ""; };
  root.addEventListener("click", e => {
    const t = e.target.closest("#xptabs button"); if (t) { kind = t.dataset.k; st = { q: "", by: "", v: "", sort: "s", limit: 48 }; $("#xpq").value = ""; $("#xpsort").value = "s"; tabs(); render(); return; }
    const c = e.target.closest(".xp-card"); if (c) { const x = ((window.XDATA || {})[kind] || []).find(i => String(i[1]) === c.dataset.q); if (x) detail(x); return; }
    const ch = e.target.closest(".xp-chip"); if (ch) { close(); st.by = ch.dataset.by; st.v = ch.dataset.v; tabs(); render(); return; }
    if (e.target.id === "xpm" || e.target.closest(".xp-close")) close();
    if (e.target.id === "xpmore") { st.limit += 48; render(); }
  });
  root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest(".xp-card")) e.target.click(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#xpm").hidden) close(); });
  $("#xpq").addEventListener("input", e => { st.q = e.target.value.trim(); st.limit = 48; render(); });
  $("#xpby").addEventListener("change", e => { st.by = e.target.value; st.v = ""; render(); });
  $("#xpv").addEventListener("change", e => { st.v = e.target.value; st.limit = 48; render(); });
  $("#xpsort").addEventListener("change", e => { st.sort = e.target.value; st.limit = 48; render(); });
  const H = location.hash.match(/^#open=x-([\w-]+):(\d+)$/);
  if (H && kinds.includes(H[1])) { kind = H[1]; load(kind).then(() => { const x = ((window.XDATA || {})[kind] || []).find(i => String(i[1]) === H[2]); if (x) detail(x); }); }
  tabs(); render();
})();
