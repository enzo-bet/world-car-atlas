/* Tyres section of the parts guide: size decoder, size comparison, date code, types, wear and history */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), esc = CA.esc;
  const box = $("#tyres"); if (!box) return;

  const LOAD = [250,257,265,272,280,290,300,307,315,325,335,345,355,365,375,387,400,412,425,437,450,462,475,487,500,515,530,545,560,580,600,615,630,650,670,690,710,730,750,775,800,825,850,875,900,925,950,975,1000,1030,1060,1090,1120,1150,1180,1215,1250,1285,1320,1360,1400,1450,1500,1550,1600,1650,1700]; // load index 60 to 126
  const SPEED = { L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300, Z: 240 };
  const TYPES = [
    ["☀️", "Summer", "Soft-ish rubber and few grooves for the best grip and braking on warm dry and wet roads. Below about 7 °C the rubber hardens and grip drops sharply."],
    ["❄️", "Winter", "Soft rubber that stays grippy in the cold, with deep tread and thousands of small slits (sipes) that bite into snow and ice. Marked with a mountain-and-snowflake symbol; required by law in some countries in winter."],
    ["🌦️", "All-season", "A compromise for mild climates: usable all year, but not as good as summer tyres in summer or winter tyres in snow. 'All-weather' tyres with the snowflake symbol are closer to winter tyres."],
    ["🏎️", "Performance (UHP)", "Ultra-high-performance tyres for sports cars, with very sticky rubber and stiff sidewalls. They grip superbly but wear out quickly, sometimes in under 20,000 km."],
    ["🛞", "Touring", "Built for comfort, low noise and long life (often 60,000 to 100,000 km) on family cars and saloons."],
    ["🔋", "EV tyres", "Made for heavy electric cars: extra load capacity, low rolling resistance for more range, and foam inside some to cut road noise."],
    ["⛰️", "All-terrain (A/T)", "For SUVs and pickups that go off the road sometimes: chunkier tread than road tyres, but still quiet enough for the motorway."],
    ["🪨", "Mud-terrain (M/T)", "Huge tread blocks with wide gaps that clear mud and grip rocks. Loud and slow-wearing on tarmac."],
    ["🛡️", "Run-flat", "Stiff sidewalls let you keep driving about 80 km at up to 80 km/h after a puncture, so many cars that use them carry no spare wheel. The ride is firmer."],
    ["🏁", "Racing slick", "No tread at all, for the most rubber on a dry track. Illegal on public roads; racing series switch to grooved wet tyres in the rain."],
    ["🔄", "Space-saver spare", "A narrow temporary spare. Usually limited to 80 km/h (50 mph) and short distances until the proper tyre is fixed."],
    ["♻️", "Retreads", "Used tyre bodies with new tread bonded on. Very common on trucks, buses and planes, and much cheaper and greener than new tyres."]
  ];
  const WEAR = [
    ["Worn in the middle", "Too much air. The centre bulges and takes all the load.", "Lower the pressure to the figure on the door sticker."],
    ["Worn on both edges", "Too little air. The tyre sags and runs on its shoulders, and also heats up and wastes fuel.", "Pump it up to the right pressure and check for slow leaks."],
    ["Worn on one edge", "The wheels are out of alignment (camber or toe), often after hitting a kerb or pothole.", "Have the wheel alignment checked."],
    ["Patchy scalloped dips (cupping)", "Worn shock absorbers or suspension parts let the wheel bounce.", "Get the shocks and suspension checked."],
    ["Feathered tread (sharp on one side of each block)", "Toe misalignment drags the tyre slightly sideways.", "Have the alignment checked."],
    ["Bulge or bubble on the sidewall", "The inner cords are broken, usually from a pothole. It can burst at any time.", "Replace the tyre straight away; it cannot be repaired."],
    ["Fine cracks in the rubber", "Age and sunlight. Rubber hardens over the years even if the tread looks fine.", "Replace tyres older than about 6 to 10 years."]
  ];
  const HISTORY = [
    ["1839", "Charles Goodyear discovers vulcanisation, which turns sticky raw rubber into a tough, springy material."],
    ["1845", "Robert William Thomson patents an air-filled tyre in Britain, but it is too early to catch on."],
    ["1888", "John Boyd Dunlop reinvents the pneumatic (air-filled) tyre for his son's tricycle in Belfast."],
    ["1891", "The Michelin brothers make a detachable tyre that can be repaired in minutes instead of hours."],
    ["1895", "Michelin fits air-filled tyres to a car for the Paris–Bordeaux–Paris race."],
    ["1904", "Carbon black is added to rubber, making tyres black and much longer-lasting."],
    ["1946", "Michelin patents the radial tyre (the X), which grips better and lasts twice as long. It slowly replaces cross-ply tyres."],
    ["1947", "Tubeless tyres arrive (BF Goodrich), so a puncture leaks slowly instead of bursting."],
    ["1970s", "Radials become standard in the US; the first run-flat tyres appear."],
    ["1992", "Silica compounds (the 'green tyre') cut rolling resistance and improve wet grip."],
    ["2012", "The EU tyre label begins, rating fuel efficiency, wet grip and noise."],
    ["2020s", "Tyres designed for heavy, quiet electric cars, airless prototypes, and rubber made from dandelions and recycled materials."]
  ];
  const LINKS = [
    ["NHTSA: tires and tire safety", "https://www.nhtsa.gov/equipment/tires", "US government advice, ratings and recalls"],
    ["EU tyre label explained", "https://energy-efficient-products.ec.europa.eu/product-list/tyres_en", "What the fuel, wet-grip and noise grades mean"],
    ["Tire Rack: tire tech", "https://www.tirerack.com/tires/tiretech/techpage.jsp?techid=1", "Hundreds of plain-English guides"],
    ["Tyre safety (TyreSafe, UK)", "https://www.tyresafe.org/", "Tread depth, pressure and checks"],
    ["Find tyre recalls (US)", "https://www.nhtsa.gov/recalls", "Search by tyre identification number"],
    ["Wikipedia: Tire", "https://en.wikipedia.org/wiki/Tire", "The full history and science"]
  ];

  box.innerHTML = `<h2>Tyres</h2>
    <p class="muted">Your tyres are the only part of the car touching the road: four patches of rubber each about the size of your hand. Here is how to read them, pick them and look after them.</p>
    <div class="tyre-tools">
      <div class="tcard"><h3>Read your tyre size</h3><p class="muted" style="font-size:13px">Type what is printed on the sidewall.</p>
        <input id="tsize" type="search" value="205/55 R16 91V" aria-label="Tyre size" spellcheck="false"><div id="tout"></div></div>
      <div class="tcard"><h3>Compare two sizes</h3><p class="muted" style="font-size:13px">Thinking of bigger wheels? Keep the total diameter within about 3%.</p>
        <div class="tcmp"><input id="ta" type="search" value="205/55 R16" aria-label="Current size"><span>→</span><input id="tb" type="search" value="225/45 R17" aria-label="New size"></div><div id="tcmp"></div></div>
      <div class="tcard"><h3>How old is your tyre?</h3><p class="muted" style="font-size:13px">Find the 4 digits at the end of the DOT code, e.g. <b>DOT … 2319</b>.</p>
        <input id="tdot" type="search" value="2319" maxlength="4" inputmode="numeric" aria-label="DOT date code"><div id="tdotout"></div></div>
    </div>
    <div class="tyre-art" aria-hidden="true">${sidewallSvg()}</div>
    <h3>Types of tyre</h3><div class="ttypes">${TYPES.map(t => `<div class="ttype"><span>${t[0]}</span><b>${t[1]}</b><p>${t[2]}</p></div>`).join("")}</div>
    <div class="tgrid2">
      <div><h3>Checks to do every month</h3><ul class="tlist">
        <li><b>Pressure:</b> check when the tyres are cold, using the figures on the sticker inside the driver's door or fuel flap, not the maximum on the tyre. Low pressure wastes fuel and wears the edges.</li>
        <li><b>Tread depth:</b> the legal minimum is 1.6 mm in the UK, EU and Australia and 2/32 inch (1.6 mm) in most US states, but wet braking gets much worse below 3 mm. Look for the small tread-wear bars in the grooves, or use a coin.</li>
        <li><b>Damage:</b> look for cuts, bulges, nails and cracks.</li>
        <li><b>Age:</b> replace tyres at about 6 to 10 years old even if the tread looks fine.</li>
        <li><b>Rotation:</b> swap front and back tyres every 8,000 to 12,000 km so they wear evenly.</li>
        <li><b>Alignment:</b> if the car pulls to one side or the steering wheel is off-centre, have the alignment checked.</li></ul></div>
      <div><h3>What the wear pattern tells you</h3><div class="twear">${WEAR.map(w => `<div><b>${w[0]}</b><p>${w[1]}</p><p class="fix">→ ${w[2]}</p></div>`).join("")}</div></div>
    </div>
    <h3>A short history of the tyre</h3><div class="ttl">${HISTORY.map(h => `<div><b>${h[0]}</b><p>${h[1]}</p></div>`).join("")}</div>
    <h3>Tyre links</h3><div class="linkgrid">${LINKS.map(l => `<a class="linkcard" href="${l[1]}" target="_blank" rel="noopener"><b>${l[0]} ↗</b><span class="muted">${l[2]}</span></a>`).join("")}</div>`;

  function sidewallSvg() {
    return `<svg viewBox="0 0 640 170"><defs><path id="arc" d="M60 160 A260 260 0 0 1 580 160"/></defs>
      <path d="M20 170 A300 300 0 0 1 620 170" fill="none" stroke="#1d222d" stroke-width="58"/>
      <path d="M20 170 A300 300 0 0 1 620 170" fill="none" stroke="#2c3240" stroke-width="2"/>
      <text font-family="Inter, sans-serif" font-weight="800" font-size="26" fill="#cfd5e2" letter-spacing="2"><textPath href="#arc" startOffset="50%" text-anchor="middle">
        <tspan fill="#ffb36b">205</tspan>/<tspan fill="#7cc4ec">55</tspan> <tspan fill="#46e08a">R</tspan><tspan fill="#ff7a3d">16</tspan> <tspan fill="#c39bff">91</tspan><tspan fill="#ff5d73">V</tspan></textPath></text></svg>
      <div class="tkey"><span style="--c:#ffb36b">205 width in mm</span><span style="--c:#7cc4ec">55 sidewall height as % of width</span><span style="--c:#46e08a">R radial</span><span style="--c:#ff7a3d">16 wheel size in inches</span><span style="--c:#c39bff">91 load index</span><span style="--c:#ff5d73">V speed rating</span></div>`;
  }

  // parse sizes like 205/55R16 91V, P225/60 R17, LT265/70R17, 31x10.50R15
  function parse(s) {
    s = s.toUpperCase().replace(/\s+/g, " ").trim();
    let m = s.match(/^(P|LT|T|ST)?\s?(\d{3})\s?\/\s?(\d{2,3})\s?(ZR|R|D|B|RF)?\s?(\d{2}(?:\.5)?)(?:\s*(\d{2,3})(?:\/\d{2,3})?\s?\(?([A-Z])\)?)?/);
    if (m) return { pre: m[1] || "", w: +m[2], ar: +m[3], con: m[4] || "R", rim: +m[5], li: m[6] ? +m[6] : null, sr: m[7] || null };
    m = s.match(/^(\d{2}(?:\.\d)?)\s?X\s?(\d{1,2}(?:\.\d{1,2})?)\s?R\s?(\d{2})/);
    if (m) { const d = +m[1] * 25.4, w = +m[2] * 25.4, rim = +m[3]; return { pre: "flotation", w: Math.round(w), ar: Math.round((d - rim * 25.4) / 2 / w * 100), con: "R", rim, li: null, sr: null }; }
    return null;
  }
  const dims = t => { const side = t.w * t.ar / 100, dia = t.rim * 25.4 + 2 * side; return { side, dia, circ: dia * Math.PI, revs: 1e6 / (dia * Math.PI) }; };
  const CON = { R: "Radial: the cords inside run across the tyre, used on almost every modern car", ZR: "Radial, rated for over 240 km/h", RF: "Run-flat radial", D: "Diagonal (cross-ply), an older design still used on some trailers and classic cars", B: "Bias-belted, a mix of cross-ply and radial" };
  const PRE = { P: "P = passenger car (US sizing)", LT: "LT = light truck: stronger, for heavy loads and towing", T: "T = temporary spare", ST: "ST = special trailer", flotation: "Off-road 'flotation' size, given in inches" };
  function decode() {
    const t = parse($("#tsize").value);
    if (!t) { $("#tout").innerHTML = `<p class="muted">Try a size like <b>225/45 R17 94W</b>.</p>`; return; }
    const d = dims(t), li = t.li && t.li >= 60 && t.li <= 126 ? LOAD[t.li - 60] : null, sp = t.sr ? SPEED[t.sr] : null;
    const rows = [
      t.pre ? ["Type", PRE[t.pre] || t.pre] : null,
      ["Width", `${t.w} mm (${(t.w / 25.4).toFixed(1)} in) across the tread`],
      ["Aspect ratio", `${t.ar}: the sidewall is ${t.ar}% of the width, ${d.side.toFixed(0)} mm tall. ${t.ar <= 40 ? "A low profile: sharp steering, firmer ride." : t.ar >= 65 ? "A tall sidewall: comfy ride, good off-road." : "A middle profile."}`],
      ["Construction", CON[t.con] || t.con],
      ["Wheel (rim) size", `${t.rim} inches (${Math.round(t.rim * 25.4)} mm)`],
      li ? ["Load index", `${t.li}: up to ${li} kg per tyre (${li * 4} kg for four)`] : null,
      sp ? ["Speed rating", `${t.sr}: up to ${t.sr === "Z" ? "over 240" : sp} km/h (${t.sr === "Z" ? "over 149" : Math.round(sp / 1.609)} mph)`] : null,
      ["Overall diameter", `${d.dia.toFixed(0)} mm (${(d.dia / 25.4).toFixed(1)} in)`],
      ["Turns per km", `${d.revs.toFixed(0)} (circumference ${(d.circ / 1000).toFixed(3)} m)`]
    ].filter(Boolean);
    $("#tout").innerHTML = `<dl class="tdl">${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>`;
  }
  function compare() {
    const a = parse($("#ta").value), b = parse($("#tb").value);
    if (!a || !b) { $("#tcmp").innerHTML = `<p class="muted">Enter two sizes like 205/55 R16.</p>`; return; }
    const da = dims(a), db = dims(b), diff = (db.dia - da.dia) / da.dia * 100, ok = Math.abs(diff) <= 3;
    const at100 = 100 * db.dia / da.dia;
    $("#tcmp").innerHTML = `<dl class="tdl"><dt>Diameter</dt><dd>${da.dia.toFixed(0)} → ${db.dia.toFixed(0)} mm (<b style="color:${ok ? "var(--good)" : "var(--bad)"}">${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%</b>)</dd>
      <dt>Sidewall</dt><dd>${da.side.toFixed(0)} → ${db.side.toFixed(0)} mm</dd><dt>Width</dt><dd>${a.w} → ${b.w} mm</dd>
      <dt>Speedometer</dt><dd>When it shows 100 km/h you would really be doing ${at100.toFixed(1)} km/h.</dd></dl>
      <p class="${ok ? "ok" : "warn"}">${ok ? "✓ Within 3%: usually fine, but check it fits and has the right load and speed rating." : "⚠ More than 3% different: the speedometer, ABS and stability control may be thrown off, and it may rub."}</p>`;
  }
  function dot() {
    const v = $("#tdot").value.replace(/\D/g, "");
    if (v.length !== 4) { $("#tdotout").innerHTML = v.length === 3 ? `<p class="warn">A 3-digit code means the tyre was made before 2000. It is far too old to use.</p>` : `<p class="muted">Enter the 4 digits, week then year.</p>`; return; }
    const wk = +v.slice(0, 2), yr = 2000 + +v.slice(2);
    if (wk < 1 || wk > 53 || yr > CA.NOW) { $("#tdotout").innerHTML = `<p class="muted">That does not look like a date code.</p>`; return; }
    const made = new Date(yr, 0, 1 + (wk - 1) * 7), age = (Date.now() - made) / (365.25 * 864e5);
    const msg = age >= 10 ? ["warn", "Replace it: more than 10 years old."] : age >= 6 ? ["warn", "Getting old: have it checked every year and plan to replace it."] : ["ok", "Still a young tyre, if the tread and sidewalls are in good shape."];
    $("#tdotout").innerHTML = `<p style="font-size:15px">Made in <b>week ${wk} of ${yr}</b> (around ${made.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}), so it is about <b>${age.toFixed(1)} years</b> old.</p><p class="${msg[0]}">${msg[1]}</p>`;
  }
  $("#tsize").addEventListener("input", decode); $("#ta").addEventListener("input", compare); $("#tb").addEventListener("input", compare); $("#tdot").addEventListener("input", dot);
  decode(); compare(); dot();
})();
