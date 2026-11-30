/* Spacecraft page: milestones, kinds of spacecraft, famous real and fictional craft, and the full lists */
(function () {
  "use strict";
  const { esc } = CA, $ = s => document.querySelector(s);
  const ICONS = { crewed: "👩‍🚀", rocket: "🚀", lander: "🛬", rover: "🛞", probe: "🛰️", satellite: "📡", telescope: "🔭", station: "🏠", cargo: "📦", other: "✨" };
  const ORDER = ["crewed", "rocket", "lander", "rover", "probe", "satellite", "telescope", "station", "cargo", "other"].filter(k => SPACE_TYPES[k]);
  const P = new URLSearchParams(location.search);
  const st = { type: SPACE_TYPES[P.get("kind")] ? P.get("kind") : "crewed", q: "", country: "", sort: "n", photo: true, limit: 60 };
  const loaded = {};
  const load = t => loaded[t] || (loaded[t] = new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "data-space-" + t + ".js"; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }));
  const link = x => x[6] ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(x[6].replace(/ /g, "_")) : "https://www.wikidata.org/wiki/Q" + x[1];
  const wiki = t => "https://en.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(t) + "&go=Go";

  const total = ORDER.reduce((s, k) => s + SPACE_TYPES[k].count, 0), photos = ORDER.reduce((s, k) => s + SPACE_TYPES[k].photos, 0);
  const famN = Object.values(SPACE_FAMOUS).flat();
  $("#sstats").innerHTML = `<div><b>${total.toLocaleString("en")}</b><span>spacecraft and rockets</span></div><div><b>${photos.toLocaleString("en")}</b><span>with photos</span></div><div><b>${ORDER.length}</b><span>kinds</span></div><div><b>${famN.filter(f => f[1] === "fiction").length}</b><span>famous fictional ships</span></div>`;
  $("#smiles").innerHTML = SPACE_MILESTONES.map(m => `<div><b>${m[0]}</b><p>${esc(m[1])}</p></div>`).join("");
  $("#stypes").innerHTML = ORDER.map(k => `<button type="button" data-t="${k}"><span>${ICONS[k]}</span><b>${esc(SPACE_TYPES[k].n)}</b><small>${SPACE_TYPES[k].count.toLocaleString("en")}</small></button>`).join("") +
    `<a href="vehicles.html"><span>🚗</span><b>Other vehicles</b><small>Ships, planes, trains…</small></a>`;

  function renderFamous() {
    const fam = SPACE_FAMOUS[st.type] || [], box = $("#sfam");
    if (!fam.length) { box.innerHTML = `<h2 class="vfam-h">All ${esc(SPACE_TYPES[st.type].n.toLowerCase())}</h2>`; return; }
    const card = f => `<article class="fcar ${f[1]}"><div class="fart">${CarArt.wiki(f[4] || f[3], "", f[0], { label: f[0] })}<span class="fbadge">${f[1] === "real" ? "Real" : "Fiction"}</span><span class="fyear">${f[2]}</span>${f[4] ? `<span class="fnote">Photo: a real ${esc(f[4].replace(/ \(.*\)$/, ""))}, not the one from the story</span>` : ""}</div>
      <div class="fbody"><h3>${esc(f[0])}</h3><p class="fabout">${esc(f[5])}</p><div class="flinks"><a href="${wiki(f[3])}" target="_blank" rel="noopener">📖 Wikipedia</a><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(f[0])}" target="_blank" rel="noopener">▶️ Videos</a></div></div></article>`;
    const az = (a, b) => a[0].replace(/^The /, "").localeCompare(b[0].replace(/^The /, "")), real = fam.filter(f => f[1] === "real").sort(az), fic = fam.filter(f => f[1] === "fiction").sort(az), name = SPACE_TYPES[st.type].n.toLowerCase();
    box.innerHTML = `<h2 class="vfam-h">⭐ Famous ${esc(name)}</h2>` +
      (real.length ? `<h3 class="fsec-h">Real <span>${real.length}</span></h3><div class="fgridc">${real.map(card).join("")}</div>` : "") +
      (fic.length ? `<h3 class="fsec-h">From fiction <span>${fic.length}</span></h3><div class="fgridc">${fic.map(card).join("")}</div>` : "") +
      `<h2 class="vfam-h" style="margin-top:30px">All ${esc(name)}</h2>`;
    CarArt.loadWiki(box);
  }
  function setType(t) {
    st.type = t; st.limit = 60; st.country = "";
    document.querySelectorAll("#stypes button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    history.replaceState(null, "", "?kind=" + t);
    renderFamous(); $("#scount").textContent = "Loading…"; $("#sgrid").innerHTML = "";
    load(t).then(() => {
      const cs = {}; SPACE[t].forEach(x => { if (x[3]) cs[x[3]] = 1; });
      $("#scountry").innerHTML = `<option value="">All countries</option>` + Object.keys(cs).sort().map(c => `<option>${esc(c)}</option>`).join("");
      render();
    }, () => { $("#scount").textContent = "This list could not load. Check your connection and try again."; });
  }
  function render() {
    const all = SPACE[st.type]; if (!all) return;
    const q = st.q.toLowerCase();
    let list = all.filter(x => (!st.photo || x[5]) && (!st.country || x[3] === st.country) && (!q || (x[0] + " " + x[2] + " " + x[3]).toLowerCase().includes(q)));
    if (st.sort === "n") list = list.slice().sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true, sensitivity: "base" }));
    else if (st.sort === "y") list = list.filter(x => x[4]).sort((a, b) => a[4] - b[4]);
    else if (st.sort === "-y") list = list.filter(x => x[4]).sort((a, b) => b[4] - a[4]);
    const shown = list.slice(0, st.limit);
    $("#scount").textContent = `${list.length.toLocaleString("en")} of ${all.length.toLocaleString("en")} ${SPACE_TYPES[st.type].n.toLowerCase()}` + (list.length > shown.length ? `, showing ${shown.length}` : "");
    $("#sgrid").innerHTML = shown.map(x => `<article class="vcar">
        <a class="vph" href="${link(x)}" target="_blank" rel="noopener">${x[5] ? CarArt.photo(CarArt.commons(x[5]), x[0], "", x[1], "", x[5]) : CarArt.none(x[0])}${x[4] ? `<span class="fyear">${x[4]}</span>` : ""}</a>
        <div class="vbody"><h3>${esc(x[0])}</h3><p class="fmeta">${[x[2], x[3]].filter(Boolean).map(esc).join(" · ") || "&nbsp;"}</p>
        <div class="flinks"><a href="${link(x)}" target="_blank" rel="noopener">📖 ${x[6] ? "Wikipedia" : "Wikidata"}</a><a href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(x[0])}" target="_blank" rel="noopener">📷 More photos</a></div></div>
      </article>`).join("") || `<p class="muted">Nothing matches. Try another word, or untick "Only with photos".</p>`;
    $("#smore").hidden = list.length <= shown.length;
  }
  $("#stypes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setType(b.dataset.t); });
  $("#sq").addEventListener("input", e => { st.q = e.target.value.trim(); st.limit = 60; render(); });
  $("#scountry").addEventListener("change", e => { st.country = e.target.value; st.limit = 60; render(); });
  $("#ssort").addEventListener("change", e => { st.sort = e.target.value; st.limit = 60; render(); });
  $("#sphoto").addEventListener("change", e => { st.photo = e.target.checked; st.limit = 60; render(); });
  $("#smore").addEventListener("click", () => { st.limit += 60; render(); });
  setType(st.type);
})();
