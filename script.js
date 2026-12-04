const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const peso = n => "₱" + Number(n).toLocaleString();
const state = { user: null, favs: new Set(), tx: [], reqs: [], posts: [], chats: [], avatar: "", editing: null, chat: null, yearly: false, method: "Card", pending: null };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cleanName = s => s.split("@")[0].replace(/[<>&"']/g, "") || "Artist";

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
const PEOPLE_POSTS = [
  { n: "Mika Santos", t: "Looking for an anime-style portrait of me and my cat. Soft colors, please!", b: "₱300 – ₱800", at: "2026-12-04T09:15" },
  { n: "Jared Cruz", t: "Need a logo for my small coffee business.", b: "₱800 – ₱2,000", at: "2026-12-03T16:40" },
  { n: "Alyssa Reyes", t: "Who can sketch a black and white family portrait as a Christmas gift?", b: "₱100 – ₱300", at: "2026-12-02T20:05" },
  { n: "Paolo Dizon", t: "Looking for a fantasy character illustration with a detailed background.", b: "₱2,000+", at: "2026-12-01T13:22" },
  { n: "Trisha Lim", t: "Need a digital painting of the sunset at Samal Island for my room.", b: "₱800 – ₱2,000", at: "2026-11-30T10:48" }
];
const VIDEOS = {
  "How to Shade Properly": "videos/shading.mp4",
  "Color Theory Basics": "videos/color-theory.mp4",
  "Master These 4": "videos/master-these-4.mp4",
  "A Gentle Start": "videos/a-gentle.mp4"
};
const TUTS = Object.keys(VIDEOS);
const STYLES = [["Drawing","#f2d13b"],["Digital Art","#4ab3ff"],["Painting","#52c26a"],["Character Design","#ff8fb3"],["Animation","#ff4a4a"]];
const PLANS = [
  { n: "Basic", m: 0, y: 0,
    mf: ["Upload up to 5 artworks","Access basic tutorials","Apply for commissions","Limited profile customization"],
    yf: ["Upload up to 5 artworks","Access basic tutorials","Apply for commissions","Limited profile customization","-No featured listings","-No analytics"] },
  { n: "Pro", m: 5, y: 50,
    mf: ["Upload up to 50 artworks","Access all tutorials & courses","Priority in commission listings","Basic analytics (views, likes)","Customize profile (banner, bio)"],
    yf: ["Upload up to 50 artworks","Access all tutorials & courses 🎓","Priority in commission listings","Basic analytics (views, likes) 📊","Customize profile (banner, bio)"] },
  { n: "Premium", m: 10, y: 100,
    mf: ["Unlimited artwork uploads","Full access to all learning content","Featured in search results","Advanced analytics (earnings, traffic)","Commission priority boost","Faster support response"],
    yf: ["Unlimited artwork uploads","Full access to all learning content","Featured in search results 🔥","Advanced analytics","Commission priority boost","Faster support"] },
  { n: "Gold", m: 25, y: 250,
    mf: ["All PREMIUM features","Top featured artist badge 🏆","Homepage spotlight placement","Unlimited commission slots","Personal portfolio website link","Early access to new features 🚀","Dedicated support / priority help"],
    yf: ["Unlimited artwork uploads","Full access to all learning content","Featured in search results 🔥","Advanced analytics (earnings, traffic) 📈","Commission priority boost","Faster support"] }
];
const ART_STYLES = [
  { n: "Sketch", price: "₱100 – ₱300", budget: "100", f: ["Black & white drawing","Basic details","Fast delivery"] },
  { n: "Colored Artwork", price: "₱300 – ₱800", budget: "300", f: ["Full color","Clean shading","Medium detail"] },
  { n: "Detailed Illustration", price: "₱800 – ₱2,000", budget: "800", f: ["High detail","Background included","Advanced shading & lighting"] },
  { n: "Custom / Premium", price: "₱2,000+", budget: "2000", f: ["Fully customized artwork","Complex designs","Priority service"] }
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
  closeSide(); closePop(); closePlans();
  $$(".view").forEach(el => el.classList.toggle("on", el.id === "v-" + v));
  markNav();
  if (v === "profile") { renderProfile(state.openTab || "Uploads"); state.openTab = null; }
  if (v === "pricing") renderStyleCards();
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
    state.user = cleanName(val("aUser"));
  } else {
    if (!/^\S+@\S+\.\S+$/.test(val("aEmail"))) return toast("Enter a valid email");
    if (pw.length < 6) return toast("Password must be at least 6 characters");
    if (pw !== val("aPass2")) return toast("Passwords do not match");
    state.user = cleanName(val("aEmail"));
  }
  loadData(); renderAuth();
  $("#okTitle").textContent = mode === "signup" ? "Sign Up Successful!" : "Login Successful!";
  open("#mOk");
}
function enterApp() { const n = state.next || "dashboard"; state.next = null; location.hash = n; route(); }
$("#okBtn").onclick = () => { close("#mOk"); if (mode === "signup") open("#mTerms"); else enterApp(); };
$("#agreeBtn").onclick = () => { close("#mTerms"); enterApp(); };
function doLogout() { state.user = null; loadData(); closeSide(); closePop(); closeChat(); renderAuth(); location.hash = "home"; route(); toast("Logged out"); }
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.switch) { e.preventDefault(); history.replaceState(null, "", "#" + t.dataset.switch); setAuth(t.dataset.switch, true); }
  if (t.dataset.soon) { e.preventDefault(); toast(t.dataset.soon + " coming soon"); }
  if (t.dataset.submit !== undefined) submitAuth();
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest("#authCard")) submitAuth(); });

/* ---------- top bar, burger menu, pop-ups ---------- */
const ic = n => `<img src="images/${n}.png" alt="">`;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HEART_ICON = svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>');
const BELL_ICON = svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>');
const SEARCH_ICON = svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.8-4.8"/>');
function renderAuth() {
  const u = state.user;
  $("#links").innerHTML = u ? "" : `<a href="#about">About</a>`;
  $("#authArea").innerHTML = `<a class="pill" href="#signup">Sign up</a><a class="pill" href="#login">Log in</a>`;
  $("#topbar").innerHTML = u ? `<label class="gs"><input id="gsearch" placeholder="Search artist, artwork..."></label>
    <button class="ib" data-go="analytics" title="Analytics">${ic("analytics")}</button>
    <button class="ib" data-go="Favorited" title="Favorites" aria-label="Favorites">${HEART_ICON}</button>
    <div class="tpill"><button class="ib" data-plans title="Plans" aria-label="Plans">${ic("cart")}</button>
    <button class="ib" data-pop="bell" title="Notifications" aria-label="Notifications">${BELL_ICON}</button>
    <button class="ib" data-pop="gear" title="Settings">${ic("settings")}</button>
    <button class="ib me" data-pop="me" title="Account">${ic("profile")}</button><span class="caret">&#9662;</span></div>` : "";
  $$(".uname").forEach(e => e.textContent = u || "Artist");
  paintAvatars();
  markNav();
}
const side = () => $("#side"), sbg = () => $("#sideBg");
function openSide() { side().classList.add("on"); sbg().classList.add("on"); }
function closeSide() { side().classList.remove("on"); sbg().classList.remove("on"); }
function closePop() { $("#pop").classList.remove("on"); $("#pop").dataset.k = ""; }
function goTab(t) { if (location.hash === "#profile") renderProfile(t); else { state.openTab = t; location.hash = "profile"; } }
function togglePop(k, btn) {
  const p = $("#pop");
  if (p.dataset.k === k && p.classList.contains("on")) return closePop();
  const html = {
    bell: `<h4>Notifications</h4><p>Jennie Kim sent you a message</p><p>Request #001 is pending</p><p>New tutorial: Color Theory Basics</p>`,
    gear: `<h4>Settings</h4><p>Signed in as @${state.user}</p><a href="#pricing">Pricing</a><a href="#about">About Diafy</a><button data-act="logout">Log out</button>`,
    me: `<h4>@${state.user}</h4><a href="#profile">My profile</a><button data-go="Transactions">Transactions</button><button data-act="logout">Log out</button>`
  }[k];
  p.innerHTML = html; p.dataset.k = k;
  const r = btn.getBoundingClientRect();
  p.style.top = (r.bottom + 10) + "px"; p.style.left = Math.max(8, Math.min(innerWidth - 250, r.right - 230)) + "px";
  p.classList.add("on");
}
document.addEventListener("click", e => {
  const el = e.target.closest("[data-go],[data-pop],[data-act],[data-plans],#burger,#sideBg");
  if (!el) { if (!e.target.closest("#pop")) closePop(); return; }
  if (el.id === "burger") openSide();
  else if (el.id === "sideBg") closeSide();
  else if (el.dataset.act === "logout") doLogout();
  else if (el.dataset.plans !== undefined) { closePop(); openPlans(); }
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
  $("#quote").textContent = "“" + QUOTES[0] + "”";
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
    <div class="row" style="justify-content:center;margin-top:6px"><button class="chip y" data-view="${a.n}">View Details</button><button class="chip g" data-chat="${a.n}">Message</button></div></div>`).join("")
    || `<p class="mut">No artists match your search.</p>`;
  $("#rArtist").innerHTML = ARTISTS.map(a => `<option>${a.n}</option>`).join("");
}
$("#flt").innerHTML = `<option value="">Filter: All</option>` + [...new Set(ARTISTS.map(a => a.s))].map(s => `<option>${s}</option>`).join("");
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.f) { const f = t.dataset.f; state.favs.has(f) ? state.favs.delete(f) : state.favs.add(f); t.classList.toggle("on"); }
  if (t.dataset.view) toast(t.dataset.view + " – portfolio coming soon");
});
$("#q").oninput = $("#sort").onchange = $("#flt").onchange = renderArtists;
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
$("#rcBtn").onclick = () => { close("#mRcpt"); goTab("Requests"); };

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

/* ---------- pricing page (Pricing Avenue) ---------- */
function renderStyleCards() {
  $("#styleCards").innerHTML = ART_STYLES.map((a, i) => `<div class="pcol"><div class="pcard">
      <button class="heart ${state.favs.has(a.n) ? "on" : ""}" data-f="${a.n}" aria-label="Favorite ${a.n}">♥</button>
      <h4>${a.n}</h4><span class="range">${a.price}</span>${a.f.map(f => `<p>${f}</p>`).join("")}</div>
      <button class="now" data-style="${i}">Request now!</button></div>`).join("")
    + `<div class="pcol"><button class="pcard find" id="findArt" aria-label="Search artists">${SEARCH_ICON}</button></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-style]");
  if (b) { const a = ART_STYLES[b.dataset.style]; $("#rType").value = a.n; $("#rBudget").value = a.budget; location.hash = "request"; }
  if (e.target.closest("#findArt")) { location.hash = "market"; setTimeout(() => $("#q").focus(), 50); }
});

/* ---------- monthly / yearly plans (opened by the cart icon) ---------- */
function renderPlans() {
  const y = state.yearly;
  $("#billLabel").textContent = y ? "Yearly Plans" : "Monthly Plans";
  $("#billBtn").textContent = y ? "Monthly Plan" : "Yearly Plan";
  $("#plans").innerHTML = PLANS.map(p => {
    const v = y ? p.y : p.m;
    return `<div class="plan ${p.n.toLowerCase()}"><div class="pname">${p.n}.${p.n === "Gold" ? '<span class="crown">👑</span>' : ""}</div>
      <div class="price"><small>$</small>${v || "Free"}${v ? `<em>/ ${y ? "year" : "month"}</em>` : ""}</div>
      <ul>${(y ? p.yf : p.mf).map(f => f[0] === "-" ? `<li class="no">${f.slice(1)}</li>` : `<li>${f}</li>`).join("")}</ul>
      <button class="start" data-plan="${p.n}">Get started</button></div>`;
  }).join("");
}
function openPlans() { state.yearly = false; renderPlans(); $("#plansPop").classList.add("on"); $("#plansPop").scrollTop = 0; document.body.style.overflow = "hidden"; }
function closePlans() { $("#plansPop").classList.remove("on"); document.body.style.overflow = ""; }
$("#billBtn").onclick = () => { state.yearly = !state.yearly; renderPlans(); };
$("#plansClose").onclick = closePlans;
$("#plansPop").onclick = e => { if (e.target.id === "plansPop") closePlans(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") closePlans(); });
document.addEventListener("click", e => { if (e.target.dataset.plan) toast(e.target.dataset.plan + (state.yearly ? " yearly" : " monthly") + " plan selected"); });

/* ---------- profile ---------- */
const TABS = ["Uploads", "Requests", "Learnt", "Favorited", "Transactions"];
function renderProfile(tab) {
  state.tab = tab;
  $("#ptabs").innerHTML = TABS.map(t => `<button class="${t === tab ? "on" : ""}" data-tab="${t}">${t}</button>`).join("");
  const data = {
    Uploads: ["No uploads yet."], Requests: [...state.posts.map(p => p.t + " (feed post)"), ...state.reqs], Learnt: ["Drawing Basics – Shading Techniques ✔"],
    Favorited: [...state.favs], Transactions: state.tx
  }[tab];
  $("#pbody").innerHTML = data.length ? data.map(d => `<p>${esc(d)}</p>`).join("") : `<p class="mut">Nothing here yet.</p>`;
}
document.addEventListener("click", e => { if (e.target.dataset.tab) renderProfile(e.target.dataset.tab); });

/* ---------- saved data (kept in this browser, per username) ---------- */
const seedChats = () => MSGS.map((n, i) => ({ n, m: [{ me: false, t: MSGSUB[i], at: null }] }));
function loadData() {
  let d = {};
  try { if (state.user) d = JSON.parse(localStorage.getItem("diafy:" + state.user.toLowerCase())) || {}; } catch (e) {}
  state.favs = new Set(d.favs || []); state.tx = d.tx || []; state.reqs = d.reqs || [];
  state.posts = d.posts || []; state.chats = d.chats || seedChats(); state.avatar = d.avatar || "";
  state.editing = null; state.tab = null;
  $$(".postIn").forEach(i => i.value = "");
  renderDashboard(); renderArtists(); renderFeed(); renderMsgs();
}
function saveData() {
  if (!state.user) return;
  const { tx, reqs, posts, chats, avatar } = state;
  try { localStorage.setItem("diafy:" + state.user.toLowerCase(), JSON.stringify({ favs: [...state.favs], tx, reqs, posts, chats, avatar })); } catch (e) {}
}

/* ---------- avatars ---------- */
const hue = n => [...n].reduce((h, c) => h + c.charCodeAt(0) * 7, 0) % 360;
const avatar = n => `<span class="pav" style="background:hsl(${hue(n)},55%,50%)">${esc(n[0].toUpperCase())}</span>`;
const myAvatar = () => state.avatar ? `<img class="pav" src="${state.avatar}" alt="">` : avatar(state.user || "Artist");
function paintAvatars() { $$("[data-myav]").forEach(e => e.innerHTML = myAvatar()); }
$("#avFile").onchange = e => {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement("canvas"), s = Math.min(img.width, img.height); c.width = c.height = 200;
    c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 200, 200);
    state.avatar = c.toDataURL("image/jpeg", .85); URL.revokeObjectURL(url); saveData(); renderFeed(); toast("Profile photo updated");
  };
  img.onerror = () => toast("That file is not an image");
  img.src = url; e.target.value = "";
};

/* ---------- commission feed ---------- */
const when = at => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
function renderFeed() {
  const mine = state.posts.map(p => {
    const editing = state.editing === p.id;
    return `<article class="card2 post-item">
      <header>${myAvatar()}<div><b class="uname">${esc(state.user || "")}</b><small>${when(p.at)}${p.edited ? " · edited" : ""}</small></div></header>
      ${editing ? `<textarea class="editIn" rows="3" maxlength="500">${esc(p.t)}</textarea>` : `<p>${esc(p.t)}</p>`}
      <div class="acts">${editing ? `<button class="chip g" data-save="${p.id}">Save</button><button class="chip" data-cancel>Cancel</button>`
        : `<button class="chip y" data-edit="${p.id}">Edit</button><button class="chip r" data-del="${p.id}">Delete</button>`}</div></article>`;
  }).join("");
  const others = PEOPLE_POSTS.map(p => `<article class="card2 post-item">
      <header>${avatar(p.n)}<div><b>${p.n}</b><small>${when(p.at)}</small></div><span class="price-tag">${p.b}</span></header>
      <p>${p.t}</p><div class="acts"><button class="chip g" data-chat="${p.n}" data-about="${p.t}">Message</button></div></article>`).join("");
  $$(".feed").forEach(f => f.innerHTML = mine + others);
  paintAvatars();
}
function addPost(input) {
  const t = input.value.trim(); if (!t) return toast("Write your request first");
  state.posts.unshift({ id: Date.now(), t, at: new Date().toISOString() });
  input.value = ""; saveData(); renderFeed(); toast("Posted to the commission feed");
  if (location.hash === "#market") $("#feedTop").scrollIntoView({ behavior: "smooth", block: "center" });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-post],[data-edit],[data-save],[data-cancel],[data-del]"); if (!b) return;
  const d = b.dataset, view = b.closest(".view");
  if (d.post !== undefined) return addPost(b.parentElement.querySelector(".postIn"));
  if (d.edit) { state.editing = +d.edit; renderFeed(); view.querySelector(".editIn").focus(); }
  if (d.cancel !== undefined) { state.editing = null; renderFeed(); }
  if (d.save) {
    const t = b.closest("article").querySelector(".editIn").value.trim(); if (!t) return toast("Your post cannot be empty");
    const p = state.posts.find(x => x.id === +d.save);
    if (t !== p.t) { p.t = t; p.edited = true; }
    state.editing = null; saveData(); renderFeed();
  }
  if (d.del && confirm("Delete this post?")) { state.posts = state.posts.filter(x => x.id !== +d.del); saveData(); renderFeed(); toast("Post deleted"); }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("postIn")) addPost(e.target); });

/* ---------- messages ---------- */
const lastText = c => { const m = c.m[c.m.length - 1]; return m ? (m.me ? "You: " : "") + m.t : "No messages yet"; };
const chatRow = c => `<button class="msg" data-chat="${esc(c.n)}">${avatar(c.n)}<div><b>${esc(c.n)}</b><small>${esc(lastText(c))}</small></div><span>&#8250;</span></button>`;
function renderMsgs() { $("#msgs").innerHTML = state.chats.slice(0, 4).map(chatRow).join(""); }
function renderChat() {
  const c = state.chats.find(x => x.n === state.chat);
  $("#chatBack").style.visibility = c ? "visible" : "hidden";
  $("#chatForm").style.display = c ? "flex" : "none";
  $("#chatWho").innerHTML = c ? avatar(c.n) + `<b>${esc(c.n)}</b>` : "<b>Messages</b>";
  $("#chatBody").innerHTML = !c ? state.chats.map(chatRow).join("")
    : c.m.map(m => `<div class="bubble ${m.me ? "me" : ""}">${esc(m.t)}${m.at ? `<small>${when(m.at)}</small>` : ""}</div>`).join("")
      || `<p class="mut">Say hello to ${esc(c.n)}.</p>`;
  $("#chatBody").scrollTop = c ? $("#chatBody").scrollHeight : 0;
}
function openChat(name, about) {
  closePop(); state.chat = name || null;
  if (name && !state.chats.some(c => c.n === name)) state.chats.unshift({ n: name, m: [] });
  $("#chatIn").value = about ? `Hi! I'm interested in your request: "${about}"` : "";
  renderChat(); renderMsgs(); open("#mChat"); if (name) $("#chatIn").focus();
}
function closeChat() { close("#mChat"); state.chats = state.chats.filter(c => c.m.length); renderMsgs(); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-chat],[data-inbox]");
  if (b) openChat(b.dataset.chat, b.dataset.about);
});
$("#chatForm").onsubmit = e => {
  e.preventDefault();
  const t = $("#chatIn").value.trim(), i = state.chats.findIndex(c => c.n === state.chat); if (!t || i < 0) return;
  const [c] = state.chats.splice(i, 1); c.m.push({ me: true, t, at: new Date().toISOString() }); state.chats.unshift(c);
  $("#chatIn").value = ""; saveData(); renderChat(); renderMsgs();
};
$("#chatBack").onclick = () => { state.chats = state.chats.filter(c => c.m.length); openChat(); };
$("#chatClose").onclick = closeChat;
$("#mChat").onclick = e => { if (e.target.id === "mChat") closeChat(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#mChat").classList.contains("on")) closeChat(); });
window.addEventListener("hashchange", () => { if ($("#mChat").classList.contains("on")) closeChat(); });
/* save after favorites and payments change */
document.addEventListener("click", e => { if (e.target.dataset.f || e.target.id === "payBtn") saveData(); });

/* ---------- init ---------- */
loadData(); renderAuth(); renderLearn(); route();