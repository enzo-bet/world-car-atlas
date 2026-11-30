/* Every kind of vehicle: type picker, filters and a photo grid. Each type's list loads only when it is opened. */
(function () {
  "use strict";
  const { esc } = CA, $ = s => document.querySelector(s);
  const P = new URLSearchParams(location.search);
  const st = { type: VEH_TYPES[P.get("type")] ? P.get("type") : "aircraft", q: "", sub: "", country: "", sort: "s", photo: true, limit: 60 };
  const ICONS = { truck: "🚚", bus: "🚌", motorcycle: "🏍️", bicycle: "🚲", tractor: "🚜", military: "🪖", train: "🚂", tram: "🚋", aircraft: "✈️", ship: "🚢", submarine: "🌊" };
  const loaded = {};
  // [name, qid, maker, country, year, photo, enwiki, sitelinks, heli]
  const load = t => loaded[t] || (loaded[t] = new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "data-veh-" + t + ".js"; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }));
  $("#vtypes").innerHTML = Object.entries(VEH_TYPES).map(([k, v]) => `<button type="button" data-t="${k}"><span>${ICONS[k] || "🚘"}</span><b>${esc(v.n)}</b><small>${v.count.toLocaleString("en")}</small></button>`).join("") +
    `<a href="index.html"><span>🚗</span><b>Cars</b><small>The catalogue</small></a>`;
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
      if (t === "aircraft") sub.innerHTML = `<option value="">Planes and helicopters</option><option value="plane">Planes</option><option value="heli">Helicopters</option>`;
      render();
    }, () => { $("#vcount").textContent = "This list could not load. Check your connection and try again."; });
  }
  function render() {
    const all = VEHICLES[st.type]; if (!all) return;
    const q = st.q.toLowerCase();
    let list = all.filter(x => (!st.photo || x[5]) && (!st.country || x[3] === st.country) && (!st.sub || (st.sub === "heli" ? x[8] : !x[8])) &&
      (!q || (x[0] + " " + x[2] + " " + x[3]).toLowerCase().includes(q)));
    if (st.sort === "n") list = list.slice().sort((a, b) => a[0].localeCompare(b[0]));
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
  $("#vtypes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setType(b.dataset.t); });
  $("#vq").addEventListener("input", e => { st.q = e.target.value.trim(); st.limit = 60; render(); });
  $("#vsub").addEventListener("change", e => { st.sub = e.target.value; st.limit = 60; render(); });
  $("#vcountry").addEventListener("change", e => { st.country = e.target.value; st.limit = 60; render(); });
  $("#vsort").addEventListener("change", e => { st.sort = e.target.value; st.limit = 60; render(); });
  $("#vphoto").addEventListener("change", e => { st.photo = e.target.checked; st.limit = 60; render(); });
  $("#vmore").addEventListener("click", () => { st.limit += 60; render(); });
  setType(st.type);
})();
