/* Every kind of vehicle: type picker, filters and a photo grid. Each type's list loads only when it is opened. */
(function () {
  "use strict";
  const { esc } = CA, $ = s => document.querySelector(s);
  const P = new URLSearchParams(location.search);
  const st = { type: VEH_TYPES[P.get("type")] ? P.get("type") : "motorcycle", q: "", sub: "", country: "", sort: "n", photo: true, limit: 60 };
  const ICONS = { truck: "🚚", bus: "🚌", motorcycle: "🏍️", bicycle: "🚲", tractor: "🚜", military: "🪖", train: "🚂", tram: "🚋", aircraft: "✈️", ship: "🚢", submarine: "🌊", space: "🚀", construction: "🏗️", emergency: "🚒", special: "🛷" };
  const loaded = {};
  // [name, qid, maker, country, year, photo, enwiki, sitelinks, heli]
  const load = t => loaded[t] || (loaded[t] = new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "data-veh-" + t + ".js"; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }));
  $("#vtypes").innerHTML = Object.entries(VEH_TYPES).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(([k, v]) => `<button type="button" data-t="${k}"><span>${ICONS[k] || "🚘"}</span><b>${esc(v.n)}</b><small>${v.count.toLocaleString("en")}</small></button>`).join("") +
    `<a href="https://world-transport-atlas.vercel.app/"><span>✈️</span><b>Planes, trains, ships</b><small>World Transport Atlas</small></a><a href="index.html"><span>🚗</span><b>Cars</b><small>The catalogue</small></a>`;
  const link = x => x[6] ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(x[6].replace(/ /g, "_")) : "https://www.wikidata.org/wiki/Q" + x[1];

  function setType(t) {
    st.type = t; st.limit = 60; st.country = ""; st.sub = "";
    document.querySelectorAll("#vtypes button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    history.replaceState(null, "", "?type=" + t);
    $("#vcount").textContent = "Loading…"; $("#vgrid").innerHTML = "";
    load(t).then(() => {
      const list = VEHICLES[t];
      const cs = {}; list.forEach(x => { if (x[3]) cs[x[3]] = (cs[x[3]] || 0) + 1; });
      $("#vcountry").innerHTML = `<option value="">All countries</option>` + Object.keys(cs).sort().map(c => `<option>${esc(c)}</option>`).join("");
      const sub = $("#vsub"); sub.hidden = t !== "aircraft";
      if (t === "aircraft") sub.innerHTML = `<option value="">All aircraft</option><option value="plane">Planes, gliders and drones</option><option value="heli">Helicopters</option>`;
      renderFamous(); render();
    }, () => { $("#vcount").textContent = "This list could not load. Check your connection and try again."; });
  }
  function render() {
    const all = VEHICLES[st.type]; if (!all) return;
    const q = st.q.toLowerCase();
    let list = all.filter(x => (!st.photo || x[5]) && (!st.country || x[3] === st.country) && (!st.sub || (st.sub === "heli" ? x[8] : !x[8])) &&
      (!q || (x[0] + " " + x[2] + " " + x[3]).toLowerCase().includes(q)));
    if (st.sort === "n") list = list.slice().sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true, sensitivity: "base" }));
    else if (st.sort === "y") list = list.filter(x => x[4]).sort((a, b) => a[4] - b[4]);
    else if (st.sort === "-y") list = list.filter(x => x[4]).sort((a, b) => b[4] - a[4]);
    const shown = list.slice(0, st.limit), T = VEH_TYPES[st.type];
    $("#vcount").textContent = `${list.length.toLocaleString("en")} of ${all.length.toLocaleString("en")} ${T.n.toLowerCase()}` + (list.length > shown.length ? `, showing ${shown.length}` : "");
    $("#vgrid").innerHTML = shown.map(x => `<article class="vcar">
        <a class="vph" href="${link(x)}" target="_blank" rel="noopener">${x[5] ? CarArt.photo(CarArt.commons(x[5]), x[0], "", x[1], "", x[5]) : CarArt.none(x[0])}${x[4] ? `<span class="fyear">${x[4]}</span>` : ""}${x[8] ? `<span class="vtag">🚁 Helicopter</span>` : ""}</a>
        <div class="vbody"><h3>${esc(x[0])}</h3><p class="fmeta">${[x[2], x[3]].filter(Boolean).map(esc).join(" · ") || "&nbsp;"}</p>
        <div class="flinks"><a href="${link(x)}" target="_blank" rel="noopener">📖 ${x[6] ? "Wikipedia" : "Wikidata"}</a><a href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(x[0])}" target="_blank" rel="noopener">📷 More photos</a></div></div>
      </article>`).join("") || `<p class="muted">Nothing matches. Try another word, or untick "Only with photos".</p>`;
    $("#vmore").hidden = list.length <= shown.length;
  }
  function renderFamous() {
    const fam = (typeof FAMOUS_VEH !== "undefined" && FAMOUS_VEH[st.type]) || [], box = $("#vfam");
    if (!fam.length) { box.innerHTML = ""; return; }
    const wiki = t => "https://en.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(t) + "&go=Go";
    const card = f => `<article class="fcar ${f[1]}"><div class="fart">${CarArt.wiki(f[4] || f[3], "", f[0], { label: f[0] })}<span class="fbadge">${f[1] === "real" ? "Real" : "Fiction"}</span><span class="fyear">${f[2]}</span>${f[4] ? `<span class="fnote">Photo: a real ${esc(f[4].replace(/ \(.*\)$/, ""))}, not the one from the story</span>` : ""}</div>
      <div class="fbody"><h3>${esc(f[0])}</h3><p class="fabout">${esc(f[5])}</p><div class="flinks"><a href="${wiki(f[3])}" target="_blank" rel="noopener">📖 Wikipedia</a><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(f[0])}" target="_blank" rel="noopener">▶️ Videos</a></div></div></article>`;
    const az = (a, b) => a[0].replace(/^The /, "").localeCompare(b[0].replace(/^The /, "")), real = fam.filter(f => f[1] === "real").sort(az), fic = fam.filter(f => f[1] === "fiction").sort(az);
    box.innerHTML = `<h2 class="vfam-h">⭐ Famous ${esc(VEH_TYPES[st.type].n.toLowerCase())}</h2>` +
      (real.length ? `<h3 class="fsec-h">Real <span>${real.length}</span></h3><div class="fgridc">${real.map(card).join("")}</div>` : "") +
      (fic.length ? `<h3 class="fsec-h">From fiction <span>${fic.length}</span></h3><div class="fgridc">${fic.map(card).join("")}</div>` : "") +
      `<h2 class="vfam-h" style="margin-top:30px">All ${esc(VEH_TYPES[st.type].n.toLowerCase())}</h2>`;
    CarArt.loadWiki(box);
  }
  $("#vtypes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setType(b.dataset.t); });
  $("#vq").addEventListener("input", e => { st.q = e.target.value.trim(); st.limit = 60; render(); });
  $("#vsub").addEventListener("change", e => { st.sub = e.target.value; st.limit = 60; render(); });
  $("#vcountry").addEventListener("change", e => { st.country = e.target.value; st.limit = 60; render(); });
  $("#vsort").addEventListener("change", e => { st.sort = e.target.value; st.limit = 60; render(); });
  $("#vphoto").addEventListener("change", e => { st.photo = e.target.checked; st.limit = 60; render(); });
  $("#vmore").addEventListener("click", () => { st.limit += 60; render(); });
  setType(st.type);
})();
