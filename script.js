const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const peso = n => "₱" + Number(n).toLocaleString();
const state = { user: null, favs: new Set(), tx: [], reqs: [], yearly: false, method: "Card", pending: null };

const ARTISTS = [
  { n: "Bob Ross", s: "Landscape", p: 20, d: 2, r: 5, c: "#3d7a5a" },
  { n: "Vincent Van Gogh", s: "Post-Impressionism", p: 60, d: 3, r: 5, c: "#2a56a8" },
  { n: "Leonardo Da Vinci", s: "Portrait", p: 100, d: 5, r: 5, c: "#8a6a34" },
  { n: "Pablo Picasso", s: "Cubism", p: 80, d: 4, r: 4, c: "#a1472f" },
  { n: "Claude Monet", s: "Impressionism", p: 55, d: 3, r: 4, c: "#6a9ec8" },
  { n: "Wassily Kandinsky", s: "Abstract", p: 45, d: 2, r: 4, c: "#8a3dff" }
];
const FEATURED = [["Edvard Munch","The Scream","scream"],["Johannes Vermeer","The Girl With the Pearl Earring","pearl-earring"],["Gustav Klimt","The Kiss","the-kiss"]];
const MSGSUB = ["Hi! Are you available for a commission?","Loved your latest artwork!","Can we talk about my request?","Sent you a reference photo."];
const OCR = [["Looking for anime-style portrait??","$30"],["Logo design for small business.","$30"]];
const VIDEOS = {
  "How to Shade Properly": "videos/shading.mp4",
  "Color Theory Basics": "videos/color-theory.mp4",
  "Master These 4": "videos/master-these-4.mp4",
  "A Gentle Start": "videos/a-gentle.mp4"
};
const TUTS = Object.keys(VIDEOS);
const STYLES = [["Drawing","#f2d13b"],["Digital Art","#4ab3ff"],["Painting","#52c26a"],["Character Design","#ff8fb3"],["Animation","#ff4a4a"]];
const PLANS = [
  ["Basic", 0, ["Upload up to 5 artworks","Access basic tutorials","Apply for commissions"]],
  ["Pro", 5, ["Upload up to 50 artworks","All tutorials & courses","Basic analytics"]],
  ["Premium", 10, ["Unlimited uploads","Featured in search","Advanced analytics","Priority support"]],
  ["Gold", 25, ["All Premium features","Top featured badge","Unlimited commission slots","Dedicated support"]]
];
const QUOTES = ["Don’t be afraid to create something that doesn’t exist yet.","Every artist was first an amateur.","Practice a little every day."];
const MSGS = ["Jennie Kim","Seakadoodoo","Charo Uyab","Pinkpantheress"];

function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 2200); }
function open(id) { $(id).classList.add("on"); }
function close(id) { $(id).classList.remove("on"); }

/* ---------- router ---------- */
const PROTECTED = ["dashboard", "analytics", "request", "profile", "learn", "market", "pricing"];
function markNav() {
  const v = location.hash.slice(1) || "home";
  $$("nav #links a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
}
function route() {
  let v = location.hash.slice(1) || "home";
  if (v === "login" || v === "signup") { setAuth(v, false); v = "auth"; }
  else if (!$("#v-" + v)) v = "home";
  if (v === "home" && state.user) { v = "dashboard"; history.replaceState(null, "", "#dashboard"); }
  if (PROTECTED.includes(v) && !state.user) {
    state.next = v; history.replaceState(null, "", "#home"); v = "home"; openGate();
  }
  document.body.classList.toggle("auth", v === "auth");
  document.body.classList.toggle("in", !!state.user && v !== "auth");
  closeSide(); closePop();
  $$(".view").forEach(el => el.classList.toggle("on", el.id === "v-" + v));
  markNav();
  if (v === "profile") renderProfile(state.tab || "Uploads");
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- start-your-journey pop-up ---------- */
function openGate() { $("#gate").classList.add("on"); }
function closeGate() { $("#gate").classList.remove("on"); }
$("#gate").onclick = e => {
  if (e.target.id === "gate") closeGate();
  const g = e.target.dataset.g;
  if (g) { closeGate(); setTimeout(() => { location.hash = g; }, 250); }
};
document.addEventListener("keydown", e => { if (e.key === "Escape") closeGate(); });

/* ---------- auth ---------- */
let mode = "login";
const SOCIALS = `<div class="soc"><button class="sb" data-soon="Facebook" aria-label="Facebook"><img src="images/facebook.png" alt=""></button><button class="sb" data-soon="Instagram" aria-label="Instagram"><img src="images/instagram.png" alt=""></button><button class="sb" data-soon="Google" aria-label="Google">G</button></div>`;
const FORMS = {
  login: `<h2>Login</h2>
    <input type="text" id="aUser" placeholder="Username" autocomplete="username">
    <input type="password" id="aPass" placeholder="Password" autocomplete="current-password">
    <div class="opts"><label><input type="checkbox">Remember me</label><a href="#" data-soon="Password reset">Forgot password?</a></div>
    <button class="main" data-submit>Login</button><div class="or">or sign in with</div>${SOCIALS}
    <div class="sw">Don’t have an account? <a href="#signup" data-switch="signup">SIGN UP</a></div>`,
  signup: `<h2>Sign up</h2>
    <input type="email" id="aEmail" placeholder="Email" autocomplete="email">
    <input type="password" id="aPass" placeholder="Password" autocomplete="new-password">
    <input type="password" id="aPass2" placeholder="Confirm Password" autocomplete="new-password">
    <div class="opts"><label><input type="checkbox">Remember me</label></div>
    <button class="main" data-submit>Sign up</button><div class="or">or sign up with</div>${SOCIALS}
    <div class="sw">Already have an account? <a href="#login" data-switch="login">LOG IN</a></div>`
};
function setAuth(m, animate) {
  mode = m;
  const wrap = $("#authWrap");
  const paint = () => {
    wrap.className = "auth-wrap " + m;
    $("#authPics").className = "collage " + (m === "login" ? "col-b" : "col-a");
    document.body.classList.toggle("flip", m === "login");
    $("#authCard").innerHTML = FORMS[m];
  };
  if (animate) { wrap.classList.add("out"); setTimeout(paint, 280); } else paint();
}
function submitAuth() {
  const val = id => ($("#" + id) ? $("#" + id).value.trim() : "");
  const pw = val("aPass");
  if (mode === "login") {
    if (val("aUser").length < 3) return toast("Enter your username (at least 3 characters)");
    if (pw.length < 4) return toast("Password must be at least 4 characters");
    state.user = val("aUser");
  } else {
    if (!/^\S+@\S+\.\S+$/.test(val("aEmail"))) return toast("Enter a valid email");
    if (pw.length < 6) return toast("Password must be at least 6 characters");
    if (pw !== val("aPass2")) return toast("Passwords do not match");
    state.user = val("aEmail").split("@")[0];
  }
  renderAuth();
  $("#okTitle").textContent = mode === "signup" ? "Sign Up Successful!" : "Login Successful!";
  open("#mOk");
}
function enterApp() { const n = state.next || "dashboard"; state.next = null; location.hash = n; route(); }
$("#okBtn").onclick = () => { close("#mOk"); if (mode === "signup") open("#mTerms"); else enterApp(); };
$("#agreeBtn").onclick = () => { close("#mTerms"); enterApp(); };
function doLogout() { state.user = null; closeSide(); closePop(); renderAuth(); location.hash = "home"; route(); toast("Logged out"); }
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.switch) { e.preventDefault(); history.replaceState(null, "", "#" + t.dataset.switch); setAuth(t.dataset.switch, true); }
  if (t.dataset.soon) { e.preventDefault(); toast(t.dataset.soon + " coming soon"); }
  if (t.dataset.submit !== undefined) submitAuth();
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest("#authCard")) submitAuth(); });

/* ---------- top bar, burger menu, pop-ups ---------- */
const ic = (n, cls) => `<img src="images/${n}.png" alt="">`;
function renderAuth() {
  const u = state.user;
  $("#links").innerHTML = u ? "" : `<a href="#about">About</a>`;
  $("#authArea").innerHTML = `<a class="pill" href="#signup">Sign up</a><a class="pill" href="#login">Log in</a>`;
  $("#topbar").innerHTML = u ? `<label class="gs"><input id="gsearch" placeholder="Search artist, artwork..."></label>
    <button class="ib" data-go="analytics" title="Analytics">${ic("analytics")}</button>
    <button class="ib" data-go="Favorited" title="Favorites">${ic("favorites")}</button>
    <div class="tpill"><button class="ib" data-go="Requests" title="Cart / requests">${ic("cart")}</button>
    <button class="ib" data-pop="bell" title="Notifications">${ic("notifications")}</button>
    <button class="ib" data-pop="gear" title="Settings">${ic("settings")}</button>
    <button class="ib me" data-pop="me" title="Account">${ic("profile")}</button><span class="caret">&#9662;</span></div>` : "";
  $$(".uname").forEach(e => e.textContent = u || "Artist");
  markNav();
}
const side = () => $("#side"), sbg = () => $("#sideBg");
function openSide() { side().classList.add("on"); sbg().classList.add("on"); }
function closeSide() { side().classList.remove("on"); sbg().classList.remove("on"); }
function closePop() { $("#pop").classList.remove("on"); $("#pop").dataset.k = ""; }
function goTab(t) { state.tab = t; if (location.hash === "#profile") renderProfile(t); else location.hash = "profile"; }
function togglePop(k, btn) {
  const p = $("#pop");
  if (p.dataset.k === k && p.classList.contains("on")) return closePop();
  const html = {
    bell: `<h4>Notifications</h4><p>Jennie Kim sent you a message</p><p>Request #001 is pending</p><p>New tutorial: Color Theory Basics</p>`,
    gear: `<h4>Settings</h4><p>Signed in as @${state.user}</p><a href="#pricing">Pricing plans</a><a href="#about">About Diafy</a><button data-act="logout">Log out</button>`,
    me: `<h4>@${state.user}</h4><a href="#profile">My profile</a><button data-go="Transactions">Transactions</button><button data-act="logout">Log out</button>`
  }[k];
  p.innerHTML = html; p.dataset.k = k;
  const r = btn.getBoundingClientRect();
  p.style.top = (r.bottom + 10) + "px"; p.style.left = Math.max(8, Math.min(innerWidth - 250, r.right - 230)) + "px";
  p.classList.add("on");
}
document.addEventListener("click", e => {
  const el = e.target.closest("[data-go],[data-pop],[data-act],#burger,#sideBg");
  if (!el) { if (!e.target.closest("#pop")) closePop(); return; }
  if (el.id === "burger") openSide();
  else if (el.id === "sideBg") closeSide();
  else if (el.dataset.act === "logout") doLogout();
  else if (el.dataset.pop) togglePop(el.dataset.pop, el);
  else if (el.dataset.go) { closePop(); el.dataset.go === "analytics" ? (location.hash = "analytics") : goTab(el.dataset.go); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeSide(); closePop(); }
  if (e.key === "Enter" && e.target.id === "gsearch") { $("#q").value = e.target.value; location.hash = "market"; route(); renderArtists(); }
});
$("#side").addEventListener("click", e => { if (e.target.tagName === "A") closeSide(); });

/* ---------- dashboard ---------- */
function renderDashboard() {
  $("#featured").innerHTML = FEATURED.map(f => `<div class="fcard"><div class="fh"><span>${f[0]}</span><button class="heart ${state.favs.has(f[1]) ? "on" : ""}" data-f="${f[1]}">♥</button></div><img src="images/${f[2]}.png" alt="${f[1]}"><p>${f[1]}</p></div>`).join("");
  $("#msgs").innerHTML = MSGS.map((m, i) => `<div class="msg"><span class="av" style="background:hsl(${300 + i * 25},60%,55%)"></span><div><b>${m}</b><small>${MSGSUB[i]}</small></div><span>&#8964;</span></div>`).join("");
  $("#quote").textContent = "“" + QUOTES[0] + "”";
  $("#ocr").innerHTML = OCR.map((o, i) => `<div class="orow"><span class="av" style="background:hsl(${i * 140 + 20},50%,70%)"></span><span class="t">${o[0]}</span><span class="price-pill">${o[1]}</span></div>`).join("");
  $("#bars").innerHTML = [30, 45, 62, 90].map((w, i) => `<div class="mut" style="font-size:.8rem">Week ${i + 1} · ${peso(w * 100)}</div><div class="bar" style="width:${w}%"></div>`).join("");
}

/* ---------- marketplace ---------- */
function renderArtists() {
  const q = $("#q").value.toLowerCase(), k = $("#sort").value, f = $("#flt").value;
  const list = ARTISTS.filter(a => (a.n + a.s).toLowerCase().includes(q) && (!f || a.s === f))
    .sort((a, b) => k === "rating" ? b.r - a.r : a[k] - b[k]);
  $("#artists").innerHTML = list.map(a => `<div class="acard2">
    <button class="heart ${state.favs.has(a.n) ? "on" : ""}" data-f="${a.n}">♥</button><b>${a.n}</b><div class="stars">${"★".repeat(a.r)}</div>
    <div class="face" style="background:linear-gradient(160deg,${a.c},#14122e)"><img src="images/profile.png" alt=""></div>
    <small>${a.s}</small><small>Price: $${a.p}–$${a.p * 2} · Delivery ${a.d}–${a.d + 1} days</small>
    <div class="row" style="justify-content:center;margin-top:6px"><button class="chip y" data-view="${a.n}">View Details</button><button class="chip g" data-hire="${a.n}">Message</button></div></div>`).join("")
    || `<p class="mut">No artists match your search.</p>`;
  $("#rArtist").innerHTML = ARTISTS.map(a => `<option>${a.n}</option>`).join("");
}
$("#flt").innerHTML = `<option value="">Filter: All</option>` + [...new Set(ARTISTS.map(a => a.s))].map(s => `<option>${s}</option>`).join("");
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.f) { const f = t.dataset.f; state.favs.has(f) ? state.favs.delete(f) : state.favs.add(f); t.classList.toggle("on"); }
  if (t.dataset.hire) { $("#rArtist").value = t.dataset.hire; location.hash = "request"; }
  if (t.dataset.view) toast(t.dataset.view + " – portfolio coming soon");
});
$("#q").oninput = $("#sort").onchange = $("#flt").onchange = renderArtists;
$("#wishBtn").onclick = () => { const v = $("#wishIn").value.trim(); if (!v) return toast("Write your wishlist first"); state.reqs.push(v + " (open request) – Pending"); $("#wishIn").value = ""; toast("Request posted!"); };

/* ---------- background glow follows the cursor ---------- */
(function () {
  let tx = innerWidth * .15, ty = innerHeight * .9, x = tx, y = ty, last = 0;
  addEventListener("mousemove", e => { tx = e.clientX; ty = e.clientY; last = performance.now(); });
  addEventListener("touchmove", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; last = performance.now(); }, { passive: true });
  (function loop(t) {
    if (t - last > 4000) { tx = innerWidth * (.5 + .4 * Math.sin(t / 4500)); ty = innerHeight * (.65 + .3 * Math.cos(t / 6000)); }
    x += (tx - x) * .06; y += (ty - y) * .06;
    const r = document.documentElement.style; r.setProperty("--mx", x + "px"); r.setProperty("--my", y + "px");
    requestAnimationFrame(loop);
  })(0);
})();

/* ---------- request + payment ---------- */
$$("input[name=dt]").forEach(r => r.onchange = () => $("#addr").style.display = r.value === "physical" ? "block" : "none");
$("#reqBtn").onclick = () => {
  const need = ["#rName", "#rEmail", "#rPhone", "#rTitle", "#rType", "#rDesc"];
  const bad = need.find(s => !$(s).value.trim());
  if (bad) { $(bad).focus(); return toast("Please fill in all required fields"); }
  if (!/^\S+@\S+\.\S+$/.test($("#rEmail").value)) return toast("Enter a valid email");
  state.pending = { title: $("#rTitle").value, artist: $("#rArtist").value, amount: +$("#rBudget").value };
  $("#payTotal").textContent = peso(state.pending.amount); open("#mPay");
};
$$("#mPay [data-m]").forEach(b => b.onclick = () => {
  state.method = b.dataset.m;
  $("#cardF").style.display = state.method === "Card" ? "block" : "none";
  $$("#mPay [data-m]").forEach(x => x.style.background = x === b ? "#ddd" : "");
});
$("#payBtn").onclick = () => {
  if (state.method === "Card") {
    if (!/^[\d\s]{12,}$/.test($("#cNum").value)) return toast("Check the card number");
    if (!/^\d{2}\/\d{2}$/.test($("#cExp").value)) return toast("Expiry must be MM/YY");
    if (!/^\d{3,4}$/.test($("#cCvv").value)) return toast("Check the CVV");
  }
  const p = state.pending;
  state.tx.push(`${p.title} · ${state.method} · ${peso(p.amount)}`);
  state.reqs.push(`${p.title} (${p.artist}) – Pending`);
  $("#rcM").textContent = state.method; $("#rcT").textContent = peso(p.amount);
  close("#mPay"); open("#mRcpt");
};
$("#rcBtn").onclick = () => { close("#mRcpt"); location.hash = "profile"; };

/* ---------- learn ---------- */
function renderLearn() {
  $("#tuts").innerHTML = TUTS.map(t => `<button class="btn tut" data-t="${t}">▶ ${t}</button>`).join("");
  $("#styles").innerHTML = STYLES.map(s => `<button class="btn" style="background:${s[1]};color:#14122e;font-weight:700" data-s="${s[0]}">${s[0]}</button>`).join("");
}
function playVideo(title) {
  const src = VIDEOS[title], box = $("#player");
  if (!src) { box.innerHTML = `<div><b>${title}</b><br><span class="mut">Video coming soon</span></div>`; return; }
  box.innerHTML = `<video controls playsinline preload="metadata" src="${src}"></video>`;
  box.querySelector("video").onerror = () => { box.innerHTML = `<div><b>${title}</b><br><span class="mut">Video not found. Check the file name in the videos folder.</span></div>`; };
}
document.addEventListener("click", e => {
  if (e.target.dataset.t) playVideo(e.target.dataset.t);
  if (e.target.dataset.s) toast(e.target.dataset.s + " courses coming soon");
});

/* ---------- pricing ---------- */
function renderPlans() {
  $("#plans").innerHTML = PLANS.map(p => {
    const price = p[1] === 0 ? "Free" : "$" + (state.yearly ? Math.round(p[1] * 10) : p[1]);
    return `<div class="card plan" style="${p[0] === "Gold" ? "border-color:var(--yel)" : ""}"><b>${p[0]}${p[0] === "Gold" ? " 👑" : ""}</b>
      <div class="price">${price}<small class="mut" style="font-size:.9rem">${p[1] ? (state.yearly ? " /yr" : " /mo") : ""}</small></div>
      <ul>${p[2].map(f => `<li>${f}</li>`).join("")}</ul><button class="btn" data-plan="${p[0]}" style="width:100%">Get started</button></div>`;
  }).join("");
  $("#billBtn").textContent = state.yearly ? "Switch to Monthly" : "Switch to Yearly";
}
$("#billBtn").onclick = () => { state.yearly = !state.yearly; renderPlans(); };
document.addEventListener("click", e => { if (e.target.dataset.plan) { state.user ? toast(e.target.dataset.plan + " plan selected") : (location.hash = "login"); } });

/* ---------- profile ---------- */
const TABS = ["Uploads", "Requests", "Learnt", "Favorited", "Transactions"];
function renderProfile(tab) {
  state.tab = tab;
  $("#ptabs").innerHTML = TABS.map(t => `<button class="${t === tab ? "on" : ""}" data-tab="${t}">${t}</button>`).join("");
  const data = {
    Uploads: ["No uploads yet."], Requests: state.reqs, Learnt: ["Drawing Basics – Shading Techniques ✔"],
    Favorited: [...state.favs], Transactions: state.tx
  }[tab];
  $("#pbody").innerHTML = data.length ? data.map(d => `<p>${d}</p>`).join("") : `<p class="mut">Nothing here yet.</p>`;
}
document.addEventListener("click", e => { if (e.target.dataset.tab) renderProfile(e.target.dataset.tab); });

/* ---------- init ---------- */
renderAuth(); renderDashboard(); renderArtists(); renderLearn(); renderPlans(); route();
