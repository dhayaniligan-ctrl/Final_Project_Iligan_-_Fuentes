const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const peso = n => "₱" + Number(n).toLocaleString();
const state = { user: null, favs: new Set(), tx: [], info: {}, works: [], notes: [], extra: [], sampleStart: null, goal: 1000, showSample: true, answers: {}, delivered: {}, posts: [], chats: [], avatar: "", editing: null, chat: null, yearly: false, blank: false, newUser: false, fresh: false };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cleanName = s => s.split("@")[0].replace(/[<>&"']/g, "") || "Artist";

const ARTISTS = [
  { n: "Bob Ross", s: "Landscape", p: 20, d: 2, r: 5, c: "#3d7a5a" },
  { n: "Vincent Van Gogh", s: "Post-Impressionism", p: 60, d: 3, r: 5, c: "#2a56a8" },
  { n: "Leonardo Da Vinci", s: "Portrait", p: 100, d: 5, r: 5, c: "#8a6a34" },
  { n: "Pablo Picasso", s: "Cubism", p: 80, d: 4, r: 4, c: "#a1472f" },
  { n: "Claude Monet", s: "Impressionism", p: 55, d: 3, r: 4, c: "#6a9ec8" },
  { n: "Wassily Kandinsky", s: "Abstract", p: 45, d: 2, r: 4, c: "#8a3dff" },
  { n: "Rembrandt", s: "Portrait", p: 90, d: 5, r: 5, c: "#6b4a2b" },
  { n: "Frida Kahlo", s: "Self-Portrait", p: 70, d: 4, r: 5, c: "#b0344f" },
  { n: "Georgia O’Keeffe", s: "Modernism", p: 50, d: 3, r: 4, c: "#c0688a" },
  { n: "Katsushika Hokusai", s: "Woodblock Print", p: 40, d: 2, r: 5, c: "#1f5f8b" }
];
const FEATURED = [["Edvard Munch","The Scream","scream"],["Johannes Vermeer","The Girl With the Pearl Earring","pearl-earring"],["Gustav Klimt","The Kiss","the-kiss"]];
const MSGSUB = ["Hi! Are you available for a commission?","Loved your latest artwork!","Can we talk about my request?","Sent you a reference photo."];
const PEOPLE_POSTS = [
  { n: "Mika Santos", t: "Looking for an anime-style portrait of me and my cat. Soft colors, please!", b: "₱300 – ₱800", at: "2026-12-04T09:15" },
  { n: "Jared Cruz", t: "Need a logo for my small coffee business.", b: "₱800 – ₱2,000", at: "2026-12-03T16:40" },
  { n: "Alyssa Reyes", t: "Who can sketch a black and white family portrait as a Christmas gift?", b: "₱100 – ₱300", at: "2026-12-02T20:05" },
  { n: "Paolo Dizon", t: "Looking for a fantasy character illustration with a detailed background.", b: "₱2,000+", at: "2026-12-01T13:22" },
  { n: "Trisha Lim", t: "Need a digital painting of the sunset at Samal Island for my room.", b: "₱800 – ₱2,000", at: "2026-11-30T10:48" },
  { n: "Rico Manalo", t: "Need a mural design for our school org room.", b: "₱2,000+", at: "2026-11-29T15:12" },
  { n: "Denise Uy", t: "Looking for cute sticker art of my two dogs.", b: "₱300 – ₱800", at: "2026-11-28T08:30" },
  { n: "Carlo Mendoza", t: "Who can draw a comic-style portrait of my barkada?", b: "₱800 – ₱2,000", at: "2026-11-27T19:55" },
  { n: "Janine Flores", t: "Need an invitation illustration for a debut party.", b: "₱300 – ₱800", at: "2026-11-26T12:04" },
  { n: "Marco Villanueva", t: "Looking for a pencil sketch of my grandparents.", b: "₱100 – ₱300", at: "2026-11-25T17:21" }
];
const VIDEOS = {
  "How to Shade Properly": "videos/shading.mp4",
  "Color Theory Basics": "videos/color-theory.mp4",
  "Master These 4": "videos/master-these-4.mp4",
  "A Gentle Start": "videos/a-gentle.mp4"
};
const TUT_INFO = {
  "How to Shade Properly": "Learn how to add light and shadow so flat shapes look solid and three-dimensional.",
  "Color Theory Basics": "A beginner’s look at the color wheel and how colors work well together.",
  "Master These 4": "Four essential skills every beginner artist should practice first.",
  "A Gentle Start": "A relaxed introduction for anyone picking up a pencil or brush for the first time."
};
/* VIDEO CREDITS: fill in "by" (creator name or channel) and "url" (link to the original video) for each file.
   Leave them empty and only the general educational-use note is shown. */
const CREDITS = {
  "videos/a-gentle.mp4": { by: "", url: "" },
  "videos/anchor-point.mp4": { by: "", url: "" },
  "videos/animate-procreate.mp4": { by: "", url: "" },
  "videos/animate-walking.mp4": { by: "", url: "" },
  "videos/character-builds.mp4": { by: "", url: "" },
  "videos/character-ideas.mp4": { by: "", url: "" },
  "videos/color-theory.mp4": { by: "", url: "" },
  "videos/digital-painting.mp4": { by: "", url: "" },
  "videos/draw-hands.mp4": { by: "", url: "" },
  "videos/draw-head.mp4": { by: "", url: "" },
  "videos/draw-lips.mp4": { by: "", url: "" },
  "videos/master-these-4.mp4": { by: "", url: "" },
  "videos/paint-northern-lights.mp4": { by: "", url: "" },
  "videos/paint-sunset.mp4": { by: "", url: "" },
  "videos/painting-techniques.mp4": { by: "", url: "" },
  "videos/render-hand-ibispaint.mp4": { by: "", url: "" },
  "videos/shading.mp4": { by: "", url: "" },
  "videos/sketch-procreate.mp4": { by: "", url: "" },
  "videos/strong-silhouette.mp4": { by: "", url: "" }
};
const CREDIT_NOTE = "Shown for educational, non-commercial class-project use. All rights belong to the original creators.";
function creditHTML(src) {
  const c = CREDITS[src] || {};
  const who = !c.by ? "" : /^https?:\/\//.test(c.url || "") ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.by)}</a>` : esc(c.by);
  return `<small class="credit">${who ? "Video by " + who + ". " : ""}${CREDIT_NOTE}</small>`;
}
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
const PROTECTED = ["me", "dashboard", "analytics", "request", "profile", "learn", "market", "pricing"];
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
  if (v === "learn") learnDefault();
  if (v === "analytics") renderAnalytics();
  if (v === "me") { $("#meForm").hidden = true; renderMe(); }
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
    <div class="opts"><label><input type="checkbox">Remember me</label><a href="#" data-forgot>Forgot password?</a></div>
    <button class="main" data-submit>Login</button><div class="or">or sign in with</div>${SOCIALS}
    <p class="demo-tag">Demo only · logins are simulated. Please don’t use a real password.</p><div class="sw">Don’t have an account? <a href="#signup" data-switch="signup">SIGN UP</a></div>`,
  signup: `<h2>Sign up</h2>
    <input type="email" id="aEmail" placeholder="Email" autocomplete="email">
    <input type="password" id="aPass" placeholder="Password" autocomplete="new-password">
    <input type="password" id="aPass2" placeholder="Confirm Password" autocomplete="new-password">
    <div class="opts"><label><input type="checkbox">Remember me</label></div>
    <button class="main" data-submit>Sign up</button><div class="or">or sign up with</div>${SOCIALS}
    <p class="demo-tag">Demo only · logins are simulated. Please don’t use a real password.</p><div class="sw">Already have an account? <a href="#login" data-switch="login">LOG IN</a></div>`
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
    state.user = cleanName(val("aUser")); state.newUser = false;
  } else {
    if (!/^\S+@\S+\.\S+$/.test(val("aEmail"))) return toast("Enter a valid email");
    if (pw.length < 6) return toast("Password must be at least 6 characters");
    if (pw !== val("aPass2")) return toast("Passwords do not match");
    state.user = cleanName(val("aEmail")); state.newUser = true; state.fresh = true;
  }
  loadData(); renderAuth();
  $("#okTitle").textContent = mode === "signup" ? "Sign Up Successful!" : "Login Successful!";
  open("#mOk");
}
function enterApp() { const n = state.next || "dashboard"; state.next = null; location.hash = n; route(); }
$("#okBtn").onclick = () => { close("#mOk"); if (mode === "signup") open("#mTerms"); else enterApp(); };
$("#agreeBtn").onclick = () => { close("#mTerms"); enterApp(); };
function doLogout() { state.user = null; state.newUser = false; loadData(); closeSide(); closePop(); closeChat(); renderAuth(); location.hash = "home"; route(); toast("Logged out"); }
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.switch) { e.preventDefault(); history.replaceState(null, "", "#" + t.dataset.switch); setAuth(t.dataset.switch, true); }
  if (t.dataset.soon) { e.preventDefault(); toast(t.dataset.soon + " coming soon"); }
  if (t.dataset.forgot !== undefined) { e.preventDefault(); openForgot(); }
  if (t.dataset.submit !== undefined) submitAuth();
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest("#authCard")) submitAuth(); });

/* ---------- forgot password (demo: no email is really sent) ---------- */
const fp = { step: 1, who: "", code: "", tries: 0 };
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const fpNote = (t) => { const m = $("#fpMsg"); if (m) m.textContent = t; };
function paintForgot() {
  const s = fp.step, b = $("#fpBox");
  const dots = `<div class="fp-steps" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= s ? "on" : ""}"></i>`).join("")}</div>`;
  const msg = `<p class="fp-msg" id="fpMsg" role="alert"></p>`;
  const demo = `<p class="demo-tag">Demo only · no email is really sent.</p>`;
  const views = {
    1: `<h3>Forgot password?</h3><p class="fp-sub">Enter your username or email and we’ll send you a 6-digit code.</p>
      <input id="fpWho" placeholder="Username or email" autocomplete="username" value="${esc(fp.who)}">${msg}
      <div class="row fp-acts"><button class="btn g" data-fp="send">Send code</button><button class="btn" data-fp="cancel">Cancel</button></div>${demo}`,
    2: `<h3>Enter the code</h3><p class="fp-sub">We sent a code to <b>${esc(fp.who)}</b>.</p>
      <div class="fp-code">Demo code: <b>${fp.code}</b></div>
      <input id="fpCode" inputmode="numeric" maxlength="6" placeholder="6-digit code" autocomplete="one-time-code">${msg}
      <div class="row fp-acts"><button class="btn g" data-fp="verify">Verify</button><button class="btn" data-fp="resend">Resend</button><button class="btn" data-fp="cancel">Cancel</button></div>`,
    3: `<h3>Create a new password</h3><p class="fp-sub">Choose a password with at least 6 characters.</p>
      <input id="fpNew" type="password" placeholder="New password" autocomplete="new-password">
      <input id="fpNew2" type="password" placeholder="Confirm new password" autocomplete="new-password">${msg}
      <div class="row fp-acts"><button class="btn g" data-fp="save">Update password</button><button class="btn" data-fp="cancel">Cancel</button></div>${demo}`
  };
  b.innerHTML = dots + views[s];
  const f = b.querySelector("input"); if (f) f.focus();
}
const newCode = () => String(Math.floor(100000 + Math.random() * 900000));
function openForgot() { Object.assign(fp, { step: 1, who: "", code: "", tries: 0 }); paintForgot(); open("#mForgot"); }
function closeForgot() { close("#mForgot"); }
$("#mForgot").addEventListener("click", e => {
  if (e.target.id === "mForgot") return closeForgot();
  const a = e.target.dataset.fp; if (!a) return;
  const v = id => ($("#" + id) ? $("#" + id).value.trim() : "");
  if (a === "cancel") return closeForgot();
  if (a === "send") {
    const w = v("fpWho"); fp.who = w;
    if (!w) return fpNote("Enter your username or email.");
    if (w.includes("@") ? !EMAIL_RE.test(w) : w.length < 3) return fpNote(w.includes("@") ? "That email doesn’t look right." : "Username must be at least 3 characters.");
    Object.assign(fp, { code: newCode(), tries: 0, step: 2 }); return paintForgot();
  }
  if (a === "resend") { Object.assign(fp, { code: newCode(), tries: 0 }); paintForgot(); return fpNote("A new code was sent."); }
  if (a === "verify") {
    if (v("fpCode") === fp.code) { fp.step = 3; return paintForgot(); }
    fp.tries++;
    if (fp.tries >= 3) { Object.assign(fp, { step: 1, code: "", tries: 0 }); paintForgot(); return fpNote("Too many wrong tries. Please start again."); }
    return fpNote("Wrong code. " + (3 - fp.tries) + " tr" + (3 - fp.tries === 1 ? "y" : "ies") + " left.");
  }
  if (a === "save") {
    const p1 = v("fpNew"), p2 = v("fpNew2");
    if (p1.length < 6) return fpNote("Password must be at least 6 characters.");
    if (p1 !== p2) return fpNote("Passwords do not match.");
    closeForgot(); toast("Password updated (demo). You can log in now.");
    const pw = $("#aPass"); if (pw) pw.focus();
  }
});
document.addEventListener("keydown", e => {
  if (!$("#mForgot").classList.contains("on")) return;
  if (e.key === "Escape") closeForgot();
  if (e.key === "Enter") { const b = $("#fpBox .btn.g"); if (b) { e.preventDefault(); b.click(); } }
});

/* ---------- top bar, burger menu, pop-ups ---------- */
const ic = n => `<img src="images/${n}.png" alt="">`;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HEART_ICON = svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>');
const BELL_ICON = svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>');
const CHAT_ICON = svg('<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.9L3 21l1.9-5.1A8.4 8.4 0 1 1 21 11.5z"/>');
const SEARCH_ICON = svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.8-4.8"/>');
function renderAuth() {
  const u = state.user;
  $("#links").innerHTML = u ? "" : `<a href="#about">About</a>`;
  $("#authArea").innerHTML = `<a class="pill" href="#signup">Sign up</a><a class="pill" href="#login">Log in</a>`;
  $("#topbar").innerHTML = u ? `<label class="gs"><input id="gsearch" placeholder="Search artist, artwork..."></label>
    <button class="ib" data-go="analytics" title="Analytics">${ic("analytics")}</button>
    <button class="ib" data-inbox title="Messages" aria-label="Messages">${CHAT_ICON}<i class="count y" data-badge="chat"></i></button>
    <button class="ib" data-go="Favorited" title="Favorites" aria-label="Favorites">${HEART_ICON}</button>
    <div class="tpill"><button class="ib" data-plans title="Plans" aria-label="Plans">${ic("cart")}</button>
    <button class="ib" data-notes title="Notifications" aria-label="Notifications">${BELL_ICON}<i class="count r" data-badge="notes"></i></button>
    <button class="ib" data-pop="gear" title="Settings">${ic("settings")}</button>
    <button class="ib me" data-pop="me" title="Account" aria-label="Account">${ic("profile")}</button></div>` : "";
  const wh = $("#welcomeH"); if (wh) wh.innerHTML = state.newUser ? "Welcome to DIAFY!" : `Welcome Back <span class="uname">Artist</span>!`;
  $$(".uname").forEach(e => e.textContent = u || "Artist");
  paintAvatars(); updateBadges();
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
    gear: `<h4>Settings</h4><p>Signed in as @${state.user}</p><a href="#pricing">Pricing</a><a href="#about">About Diafy</a><button data-act="logout">Log out</button>`,
    me: `<h4>@${state.user}</h4><a href="#me">My profile</a><a href="#profile">My portfolio</a><button data-go="Transactions">Transactions</button><button data-act="logout">Log out</button>`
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
  $("#rArtist").innerHTML = [...ARTISTS.map(a => a.n), FEATURED_ARTIST.n].map(n => `<option>${n}</option>`).join("");
}
$("#flt").innerHTML = `<option value="">Filter: All</option>` + [...new Set(ARTISTS.map(a => a.s))].map(s => `<option>${s}</option>`).join("");
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.f) { const f = t.dataset.f; state.favs.has(f) ? state.favs.delete(f) : state.favs.add(f); t.classList.toggle("on"); }
  if (t.dataset.view) openArtist(t.dataset.view);
});
/* ---------- artist details pop-up ---------- */
const FEATURED_ARTIST = { n: "Dhayan Iligan", s: "Sketch, Portrait, Digital Art", c: "#6a2ad9", r: 5, price: "$20–$100", days: "2–3 days", life: "", bio: "Diafy’s featured artist, taking commissions for sketches, portraits and digital art." };
function artistProfile(name) {
  const a = ARTISTS.find(x => x.n === name);
  if (a) return { n: a.n, s: a.s, c: a.c, r: a.r, price: `$${a.p}–$${a.p * 2}`, days: `${a.d}–${a.d + 1} days`, life: ARTIST_INFO[a.n][0], bio: ARTIST_INFO[a.n][1] };
  return name === FEATURED_ARTIST.n ? FEATURED_ARTIST : null;
}
function openArtist(name) {
  const p = artistProfile(name); if (!p) return toast("Profile not available");
  closePop();
  const works = Object.entries(ART_INFO).filter(([, w]) => w.by === p.n);
  const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "";
  $("#artBox").innerHTML = `<button class="px" data-av="close" aria-label="Close">&times;</button>
    <div class="av-head"><div class="face" style="background:linear-gradient(160deg,${p.c},#14122e)"><img src="images/profile.png" alt=""></div>
      <div><h3>${esc(p.n)}</h3><div class="stars" aria-label="${p.r} out of 5 stars">${"★".repeat(p.r)}</div><span class="av-tag">${esc(p.s)}</span></div></div>
    <p class="av-bio">${esc(p.bio)}</p>
    <dl class="av-facts">${fact("Lived", p.life)}${fact("Price", p.price)}${fact("Delivery", p.days)}</dl>
    ${works.length ? `<h4>Known works</h4><div class="av-works">${works.map(([t, w]) => `<figure><img src="images/${w.img}.png" alt="${esc(t)}" onerror="this.remove()"><figcaption>${esc(t)}<small>${esc(w.when)}</small></figcaption></figure>`).join("")}</div>` : ""}
    <div class="row av-acts"><button class="chip g" data-av="request" data-n="${esc(p.n)}">Request commission</button><button class="chip y" data-chat="${esc(p.n)}">Message</button><button class="chip" data-av="close">Close</button></div>
    <small class="credit">Sample listing for a class project. No real commission is created.</small>`;
  open("#mArtist");
}
const closeArtist = () => close("#mArtist");
$("#mArtist").addEventListener("click", e => {
  if (e.target.id === "mArtist") return closeArtist();
  if (e.target.closest("[data-chat]")) return closeArtist();
  const b = e.target.closest("[data-av]"); if (!b) return;
  if (b.dataset.av === "close") return closeArtist();
  if (b.dataset.av === "request") {
    const n = b.dataset.n; closeArtist(); location.hash = "request";
    const sel = $("#rArtist"); if (![...sel.options].some(o => o.value === n)) sel.add(new Option(n));
    sel.value = n;
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#mArtist").classList.contains("on")) closeArtist(); });
window.addEventListener("hashchange", () => { if ($("#mArtist").classList.contains("on")) closeArtist(); });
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
  openCheckout({ kind: "commission", title: $("#rTitle").value.trim(), artist: $("#rArtist").value, amount: +$("#rBudget").value, desc: $("#rDesc").value.trim(), type: $("#rType").value.trim(), style: $("#rStyle").value.trim(), due: $("#rDate").value });
};

/* ---------- checkout (demo only: no real payment, no passwords or PINs) ---------- */
const USD_RATE = 61.276;
const money = n => "₱" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const payIcon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const METHODS = {
  card: { n: "Credit/Debit Card", i: payIcon('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'), acc: [["Card", "Sample card •••• 0000"], ["Card holder", "Demo User"]] },
  online: { n: "Online Wallet (demo)", i: payIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'), acc: [["Account", "Demo online wallet"]] },
  mobile: { n: "Mobile Wallet (demo)", i: payIcon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'), acc: [["Account", "Demo mobile wallet"]] },
  bank: { n: "Bank Transfer (demo)", i: payIcon('<path d="M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>'), acc: [["Account", "Demo bank account"]] }
};
let pay = null;
const rows = list => list.map(([a, b]) => `<div class="prow"><span>${a}</span><b>${esc(b)}</b></div>`).join("");
function openCheckout(order) { pay = { ...order, step: "choose", method: null, more: false }; closePlans(); paintPay(); open("#mPay"); }
function closeCheckout() { close("#mPay"); pay = null; }
function paintPay() {
  const p = pay, plan = p.kind === "plan", m = METHODS[p.method];
  const price = plan ? "$" + p.usd : money(p.amount);
  const head = title => `<div class="phead">${p.step === "done" ? "<span></span>" : `<button data-pay="back" aria-label="Back">&#8249;</button>`}<h3>${title}</h3>${p.step === "done" ? "<span></span>" : `<button data-pay="close" aria-label="Cancel payment">&times;</button>`}</div>`;
  const demo = `<p class="demo">Demo checkout · no real money moves</p>`;
  const banner = `<div class="pban">${payIcon('<path d="m3 11 9-8 9 8M5 10v11h5v-6h4v6h5V10"/>')}
    <div><small>${plan ? "Selected plan" : "Project"}</small><b>${esc(plan ? p.plan : p.title)}</b></div>
    <div><small>${plan ? "Monthly/Year" : "Artist"}</small><b>${esc(plan ? p.period : p.artist)}</b></div>
    <div><small>Amount</small><b>${price}</b></div></div>`;
  const summary = rows([["Company", "DIAFY"], ["Payment method", m ? m.n : ""]]);
  const total = `<div class="prow total"><span>Total amount</span><b>${money(p.amount)}</b></div>`;
  const views = {
    choose: () => head("Choose payment method") + banner +
      Object.entries(METHODS).filter(([k]) => p.more || k !== "bank").map(([k, v]) => `<button class="popt" data-method="${k}">${v.i}<span>${v.n}</span></button>`).join("") +
      (p.more ? "" : `<button class="popt other" data-pay="more">Other options</button>`) + demo,
    account: () => head(m.n) + `<div class="plogo">${m.i}</div>` + rows(m.acc) + `<p class="note-s">This sample account is filled in for you. Never type a real password, PIN or card number into a demo.</p><button class="pbtn" data-pay="review">Continue</button>` + demo,
    review: () => head("Review payment") + `<div class="plogo">${m.i}</div>` + summary + "<hr>" +
      rows([["Price", price], ["Coupon discount", "0.00"], ...(plan ? [["Demo rate", `$1 = ₱${USD_RATE}`]] : [])]) + "<hr>" + total + `<button class="pbtn" data-pay="confirm">Confirm</button>` + demo,
    done: () => head("") + `<div class="plogo ok-i">✓</div><h3 class="psucc">Demo payment successful!</h3>` + summary + "<hr>" + total + `<button class="pbtn" data-pay="finish">Back to DIAFY</button>` + demo
  };
  $("#payBox").innerHTML = views[p.step]();
}
function confirmPay() {
  const p = pay, plan = p.kind === "plan", method = METHODS[p.method].n;
  const title = plan ? `${p.plan} plan (${p.period})` : p.title;
  state.tx.unshift({ title, artist: plan ? "Diafy" : p.artist, amount: p.amount, desc: plan ? "Diafy plan subscription (demo)." : p.desc, type: p.type, style: p.style, due: p.due, method, status: plan ? "Completed" : "Pending", at: new Date().toISOString() });
  notify("💳", `Demo payment of ${money(p.amount)} for "${title}" ${plan ? "completed" : "is pending"}`, "Transactions");
  if (!plan) $$("#v-request input:not([type=radio]):not(#rCountry), #v-request textarea").forEach(i => i.value = "");
  p.step = "done"; saveData(); paintPay();
}
$("#mPay").addEventListener("click", e => {
  if (!pay) return;
  const m = e.target.closest("[data-method]"), b = e.target.closest("[data-pay]"), a = b && b.dataset.pay;
  if (m) { pay.method = m.dataset.method; pay.step = "account"; return paintPay(); }
  if (a === "close") return closeCheckout();
  if (a === "back") { if (pay.step === "choose") return closeCheckout(); pay.step = pay.step === "review" ? "account" : "choose"; }
  if (a === "more") pay.more = true;
  if (a === "review") pay.step = "review";
  if (a === "confirm" && pay.step === "review") return confirmPay();
  if (a === "finish") { const tab = pay.kind === "plan" ? "Transactions" : "My Requests"; reqFilter = "All"; closeCheckout(); return goTab(tab); }
  if (a) paintPay();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && pay) closeCheckout(); });
window.addEventListener("hashchange", () => { if (pay) closeCheckout(); });
/* paid plans go to checkout, the free plan is applied right away */
document.addEventListener("click", e => {
  const name = e.target.dataset.plan; if (!name) return;
  const p = PLANS.find(x => x.n === name), usd = state.yearly ? p.y : p.m;
  if (!usd) { notify("⭐", "You selected the Basic free plan", ""); return toast("Basic plan selected"); }
  openCheckout({ kind: "plan", plan: name, period: state.yearly ? "Yearly" : "Monthly", usd, amount: Math.round(usd * USD_RATE * 100) / 100 });
});

/* ---------- learn ---------- */
function renderLearn() {
  $("#tuts").innerHTML = TUTS.map(t => `<button class="btn tut" data-t="${t}">▶ ${t}</button>`).join("");
  $("#styles").innerHTML = STYLES.map(s => `<button class="btn" style="background:${s[1]};color:#14122e;font-weight:700" data-s="${s[0]}">${s[0]}</button>`).join("");
}
function playVideo(title) {
  const src = VIDEOS[title], box = $("#player");
  const info = $("#playerInfo");
  if (!src) { box.innerHTML = `<div><b>${title}</b><br><span class="mut">Video coming soon</span></div>`; info.innerHTML = ""; return; }
  box.innerHTML = `<video controls playsinline preload="metadata" src="${src}"></video>`;
  info.innerHTML = `<h4>${title}</h4><p>${TUT_INFO[title] || ""}</p>${creditHTML(src)}`;
  box.querySelector("video").onerror = () => { box.innerHTML = `<div><b>${title}</b><br><span class="mut">Video not found. Check the file name in the videos folder.</span></div>`; info.innerHTML = ""; };
}
document.addEventListener("click", e => {
  if (e.target.dataset.t) playVideo(e.target.dataset.t);
  if (e.target.dataset.s) openStyle(e.target.dataset.s);
});

/* ---------- tutorials by style (Learn page) ---------- */
const COURSES = {
  "Drawing": {
  vids: [
    { t: "Draw Hands", d: "A quick pencil tutorial on drawing hands, step by step.", src: "videos/draw-hands.mp4", thumb: "videos/thumbs/draw-hands.jpg", len: "0:21" },
    { t: "Draw the Head", d: "Start with a circle and guidelines to place the features of the head.", src: "videos/draw-head.mp4", thumb: "videos/thumbs/draw-head.jpg", len: "0:37" },
    { t: "How to Draw Lips", d: "A short, easy-to-follow lesson on drawing lips.", src: "videos/draw-lips.mp4", thumb: "videos/thumbs/draw-lips.jpg", len: "0:11" }
  ],
  demos: [
    ["Drawing Eyes", "Step-by-step guide to drawing realistic eyes."],
    ["Drawing Feet", "Simple shapes for drawing feet from any angle."],
    ["Gesture Drawing Basics", "Capture movement quickly with loose gesture lines."]
  ] },
  "Digital Art": {
  vids: [
    { t: "Learn Digital Painting", d: "A beginner-friendly, full-length introduction to digital painting.", src: "videos/digital-painting.mp4", thumb: "videos/thumbs/digital-painting.jpg", len: "13:11" },
    { t: "Sketch in Procreate", d: "Build up a sketch step by step, starting from simple guide shapes.", src: "videos/sketch-procreate.mp4", thumb: "videos/thumbs/sketch-procreate.jpg", len: "0:45" },
    { t: "Render a Hand in ibisPaint", d: "Learn how to render a hand in ibisPaint with colors and blending.", src: "videos/render-hand-ibispaint.mp4", thumb: "videos/thumbs/render-hand-ibispaint.jpg", len: "0:27" }
  ],
  demos: [
    ["Digital Brush Basics", "Pick and adjust brushes for sketching and painting."],
    ["Layers Explained", "Organize your artwork with layers and blend modes."],
    ["Clean Lineart", "Get smooth, confident lines for finished artwork."]
  ] },
  "Painting": {
  vids: [
    { t: "Paint the Northern Lights", d: "Watch the northern lights come to life with paint, layer by layer.", src: "videos/paint-northern-lights.mp4", thumb: "videos/thumbs/paint-northern-lights.jpg", len: "0:20" },
    { t: "Paint the Sunset", d: "A relaxing sunset painting demo using warm golden tones.", src: "videos/paint-sunset.mp4", thumb: "videos/thumbs/paint-sunset.jpg", len: "0:42" },
    { t: "Painting Techniques", d: "Learn acrylic painting techniques such as dry brush and glazing.", src: "videos/painting-techniques.mp4", thumb: "videos/thumbs/painting-techniques.jpg", len: "7:23" }
  ],
  demos: [
    ["Color Mixing Basics", "Mix any color you need from a few basic paints."],
    ["Painting Clouds", "Soft, fluffy clouds with simple blending."],
    ["Blending Techniques", "Smooth transitions between colors and values."]
  ] },
  "Character Design": {
  vids: [
    { t: "Character Builds", d: "See how simple shapes, proportions and color build a character.", src: "videos/character-builds.mp4", thumb: "videos/thumbs/character-builds.jpg", len: "0:12" },
    { t: "Character Ideas", d: "Quick ideas to inspire your next character design, from outfits to poses.", src: "videos/character-ideas.mp4", thumb: "videos/thumbs/character-ideas.jpg", len: "0:14" },
    { t: "Strong Silhouettes for Characters", d: "Why a strong silhouette makes a character instantly recognizable.", src: "videos/strong-silhouette.mp4", thumb: "videos/thumbs/strong-silhouette.jpg", len: "1:15" }
  ],
  demos: [
    ["Face Shapes", "Use different face shapes to give characters personality."],
    ["Costume Design Basics", "Design outfits that match a character's story."],
    ["Color Palettes for Characters", "Choose colors that make characters stand out."]
  ] },
  "Animation": {
  vids: [
    { t: "Animate in Procreate", d: "Get started with frame-by-frame animation in Procreate.", src: "videos/animate-procreate.mp4", thumb: "videos/thumbs/animate-procreate.jpg", len: "0:38" },
    { t: "Animate Walking", d: "Learn how to animate a simple walking stick figure.", src: "videos/animate-walking.mp4", thumb: "videos/thumbs/animate-walking.jpg", len: "0:13" },
    { t: "Learn the Anchor Point", d: "Move the anchor point to the point of connection so parts rotate naturally.", src: "videos/anchor-point.mp4", thumb: "videos/thumbs/anchor-point.jpg", len: "0:18" }
  ],
  demos: [
    ["Bouncing Ball Animation", "The classic first exercise for learning animation."],
    ["Timing and Spacing", "Make motion feel natural and weighty."],
    ["Frame by Frame Basics", "Plan, draw and play back your first animation."]
  ] },
};
let openedStyle = null;
const lvStop = () => { const v = $("#lvPlayer video"); if (v) v.pause(); };
function openStyle(name, scroll = true) {
  const panel = $("#lvPanel"), c = COURSES[name];
  if (!c) return;
  $$("#styles .btn").forEach(b => b.classList.toggle("on", b.dataset.s === name));
  if (openedStyle === name) { if (scroll) panel.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  openedStyle = name;
  lvStop();
  const col = STYLES.find(s => s[0] === name)[1];
  $("#lvPlayer").hidden = true; $("#lvPlayer").innerHTML = "";
  $("#lvTitle").textContent = name + " tutorials";
  $("#lvCount").textContent = c.vids.length + " playable · " + c.demos.length + " coming soon";
  $("#lvGrid").innerHTML = c.vids.map((v, i) => `<button class="lv-card" data-lv="${name}|${i}" aria-label="Play ${v.t}">
      <div class="lv-th"><img src="${v.thumb}" alt="" loading="lazy"><div class="lv-pl"><span>&#9654;</span></div><i class="lv-len">${v.len}</i></div>
      <div class="lv-tx"><b>${v.t}</b><p>${v.d}</p></div></button>`).join("")
    + c.demos.map(d => `<div class="lv-card lv-demo" data-demo="${d[0]}" aria-disabled="true">
      <div class="lv-th" style="background:linear-gradient(135deg,${col},#14122e)"><div class="lv-pl"><span>&#9203;</span></div><i class="lv-bd">Demo</i></div>
      <div class="lv-tx"><b>${d[0]}</b><p>${d[1]}</p></div></div>`).join("");
  panel.hidden = false;
  if (scroll) panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
function learnDefault() { openedStyle = null; openStyle("Drawing", false); }
function playLesson(key) {
  const [name, i] = key.split("|"), v = COURSES[name].vids[+i], box = $("#lvPlayer");
  $$("#lvGrid .lv-card").forEach(c => c.classList.toggle("on", c.dataset.lv === key));
  box.hidden = false;
  box.innerHTML = `<video controls autoplay playsinline preload="metadata" poster="${v.thumb}" src="${v.src}"></video><h4>${v.t}</h4><p>${v.d}</p>${creditHTML(v.src)}`;
  box.querySelector("video").onerror = () => { box.innerHTML = `<h4>${v.t}</h4><p>Video not found. Check that ${v.src} is in your videos folder.</p>`; };
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
document.addEventListener("click", e => {
  const c = e.target.closest("[data-lv]"); if (c) return playLesson(c.dataset.lv);
  const d = e.target.closest("[data-demo]"); if (d) toast(d.dataset.demo + " is a demo card. Video coming soon.");
});
document.addEventListener("play", e => { $$("video").forEach(v => { if (v !== e.target) v.pause(); }); }, true);
window.addEventListener("hashchange", lvStop);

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

/* ---------- sample data ---------- */
const SAMPLE_POSTS = ["Looking for someone to paint a mountain landscape for our living room.", "Need a minimalist logo for a school project.", "Who can draw my cat as a royal portrait?", "Looking for a watercolor bouquet for a gift.", "Need character art for a short comic.", "Can someone sketch a vintage jeepney?", "Looking for a poster design for our class event.", "Need a digital portrait for my profile.", "Who can paint a beach sunset on canvas?", "Looking for sticker designs with food characters."]
  .map((t, i) => ({ id: i + 1, t, at: `2026-11-${23 - i * 2 < 10 ? "0" : ""}${23 - i * 2}T14:00` }));
const SAMPLE_FAVS = ["The Scream", "The Girl With the Pearl Earring", "The Kiss", "Mona Lisa", "The Starry Night", "Water Lilies", "Woman with a Parasol", "Frida Kahlo", "Bob Ross", "Katsushika Hokusai"];
const SAMPLE_TX = [["Family portrait","Leonardo Da Vinci",2000,"GCash"],["Mountain view","Bob Ross",800,"Card"],["Night sky canvas","Vincent Van Gogh",800,"PayPal"],["Garden painting","Claude Monet",800,"GCash"],["Abstract poster","Wassily Kandinsky",300,"Card"],["Cubist avatar","Pablo Picasso",300,"GCash"],["Pencil portrait","Rembrandt",100,"PayPal"],["Self-portrait study","Frida Kahlo",300,"Card"],["Flower close-up","Georgia O’Keeffe",800,"GCash"],["Wave print","Katsushika Hokusai",100,"Card"]]
  .map((x, i) => ({ title: x[0], artist: x[1], amount: x[2], method: x[3], desc: "Sample commission payment.", status: "Completed", at: `2026-11-${20 - i}T10:30` }));
const SAMPLE_PENDING = [["Anniversary portrait","Leonardo Da Vinci",2000,"GCash"],["Forest landscape","Bob Ross",800,"Card"],["Sunflower study","Vincent Van Gogh",800,"GCash"],["Pond at dawn","Claude Monet",800,"PayPal"],["Color composition","Wassily Kandinsky",300,"GCash"],["Face in shapes","Pablo Picasso",300,"Card"],["Candlelight sketch","Rembrandt",100,"GCash"],["Floral self-portrait","Frida Kahlo",800,"PayPal"],["Desert bloom","Georgia O’Keeffe",300,"Card"],["Mountain print","Katsushika Hokusai",100,"GCash"]]
  .map((x, i) => ({ title: x[0], artist: x[1], amount: x[2], method: x[3], desc: "Sample commission payment.", status: "Pending", at: `2026-12-0${3 - (i % 3)}T0${9 - (i % 5)}:15` }));
const LESSONS = [["Drawing Basics – Shading Techniques","Drawing","Use light and shadow to give a drawing depth and form."],["How to Shade Properly","Drawing","Control pencil pressure and blend smooth gradients."],["Color Theory Basics","Painting","Understand the color wheel, contrast and harmony."],["A Gentle Start","Beginner","Warm-up exercises for building confidence with lines."],["Perspective Made Simple","Drawing","Draw rooms and streets using one and two vanishing points."],["Anatomy for Beginners","Character Design","Block out the human figure with simple shapes."],["Watercolor Washes","Painting","Lay flat and graded washes without hard edges."],["Digital Brushes 101","Digital Art","Pick the right brush for sketching, inking and coloring."],["Designing a Character","Character Design","Use silhouette and color to show personality."],["Your First Animation","Animation","Animate a bouncing ball with timing and spacing."]];

/* ---------- profile ---------- */
const TABS = ["Uploads", "My Requests", "Requests", "Learnt", "Favorited", "Transactions"];
const ART_INFO = {
  "Mona Lisa": { by: "Leonardo Da Vinci", when: "c. 1503–1519", img: "monalisa", d: "A seated woman with a faint smile before a hazy landscape, painted with very soft shading." },
  "The Starry Night": { by: "Vincent Van Gogh", when: "1889", img: "starry", d: "A swirling night sky over a quiet village, painted while Van Gogh stayed in Saint-Rémy." },
  "Water Lilies": { by: "Claude Monet", when: "c. 1896–1926", img: "flower", d: "Part of a long series showing the lily pond in Monet’s garden at Giverny." },
  "Woman with a Parasol": { by: "Claude Monet", when: "1875", img: "umbrella", d: "Monet’s wife and son on a breezy hillside, painted with quick, bright strokes." },
  "The Scream": { by: "Edvard Munch", when: "1893", img: "scream", d: "A figure on a bridge holds its face under a swirling orange sky. It is one of the best-known images of anxiety in art." },
  "The Girl With the Pearl Earring": { by: "Johannes Vermeer", when: "c. 1665", img: "pearl-earring", d: "A girl in a blue and yellow headscarf glances over her shoulder, with soft light catching her face and the pearl." },
  "The Kiss": { by: "Gustav Klimt", when: "1907–1908", img: "the-kiss", d: "An embracing couple wrapped in patterned robes, painted with gold leaf during Klimt’s Golden Period." }
};
const ARTIST_INFO = {
  "Bob Ross": ["1942–1995", "American painter known for calm landscapes and the TV show The Joy of Painting."],
  "Vincent Van Gogh": ["1853–1890", "Dutch painter known for bold color and expressive brushwork, including The Starry Night."],
  "Leonardo Da Vinci": ["1452–1519", "Italian Renaissance artist and inventor who painted the Mona Lisa."],
  "Pablo Picasso": ["1881–1973", "Spanish artist and co-founder of Cubism."],
  "Claude Monet": ["1840–1926", "French painter and a founder of Impressionism, known for his water lilies."],
  "Wassily Kandinsky": ["1866–1944", "Russian-born painter and a pioneer of abstract art."],
  "Rembrandt": ["1606–1669", "Dutch master of portraits and dramatic light and shadow."],
  "Frida Kahlo": ["1907–1954", "Mexican painter known for her vivid self-portraits."],
  "Georgia O’Keeffe": ["1887–1986", "American modernist known for large flower paintings and desert landscapes."],
  "Katsushika Hokusai": ["1760–1849", "Japanese artist who made the woodblock print The Great Wave off Kanagawa."]
};
const INCOMING = [
  { id: "r1", n: "Bea Navarro", title: "Couple portrait", t: "Can you paint me and my partner for our anniversary? Warm colors, please.", b: "₱800 – ₱2,000", at: "2026-12-04T14:10", due: "Dec 20, 2026" },
  { id: "r2", n: "Kevin Tan", title: "Gaming avatar", t: "I need an anime-style avatar for my streaming page.", b: "₱300 – ₱800", at: "2026-12-03T11:25", due: "Dec 12, 2026" },
  { id: "r3", n: "Nicole Ramos", title: "Pet sketch", t: "Could you sketch my dog from a photo? Black and white is fine.", b: "₱100 – ₱300", at: "2026-12-01T18:45", due: "Dec 10, 2026" },
  { id: "r4", n: "Leo Garcia", title: "Band poster", t: "We need a poster for our gig. Bold colors and a retro feel.", b: "₱800 – ₱2,000", at: "2026-11-30T09:10", due: "Dec 15, 2026" },
  { id: "r5", n: "Faith Aquino", title: "Birthday portrait", t: "A digital portrait of my mom for her birthday.", b: "₱300 – ₱800", at: "2026-11-29T20:32", due: "Dec 18, 2026" },
  { id: "r6", n: "Ian Bautista", title: "Shop logo", t: "A simple logo for my online thrift shop.", b: "₱800 – ₱2,000", at: "2026-11-28T13:47", due: "Dec 14, 2026" },
  { id: "r7", n: "Sofia Ramos", title: "Book cover", t: "I need cover art for my short story collection.", b: "₱2,000+", at: "2026-11-27T10:05", due: "Jan 8, 2027" },
  { id: "r8", n: "Gab Torres", title: "Chibi characters", t: "Chibi versions of me and three friends.", b: "₱300 – ₱800", at: "2026-11-26T16:18", due: "Dec 22, 2026" },
  { id: "r9", n: "Hannah Sy", title: "House painting", t: "Can you paint our family house from a photo?", b: "₱800 – ₱2,000", at: "2026-11-25T08:52", due: "Dec 23, 2026" },
  { id: "r10", n: "Noel Castillo", title: "Tattoo design", t: "Looking for a line art design of an eagle.", b: "₱100 – ₱300", at: "2026-11-24T21:40", due: "Dec 11, 2026" }
];
const infoCard = ({ cover, title, meta, desc, tag, actions }) => `<article class="icard">${cover || ""}<div class="ibody">
  ${tag ? `<span class="price-tag">${esc(tag)}</span>` : ""}<h3>${esc(title)}</h3><small>${meta.map(esc).join("<br>")}</small><p>${esc(desc)}</p>
  ${actions ? `<div class="acts">${actions}</div>` : ""}</div></article>`;
const cover = (img, color, label) => `<div class="icover" style="background:linear-gradient(160deg,${color},#14122e)">${img ? `<img class="${label ? "icon" : ""}" src="images/${img}.png" alt="" onerror="this.remove()">` : ""}${label ? `<b>${label}</b>` : ""}</div>`;
function favCard(f) {
  const remove = `<button class="chip r" data-unfav="${esc(f)}">Remove</button>`;
  const art = ART_INFO[f], a = ARTISTS.find(x => x.n === f), s = ART_STYLES.find(x => x.n === f);
  if (art) return infoCard({ cover: cover(art.img, "#5a3d7a"), title: f, meta: ["Artist: " + art.by, "Created: " + art.when], desc: art.d, actions: remove });
  if (a) return infoCard({ cover: cover("profile", a.c, a.s), title: f, meta: ["Lived: " + ARTIST_INFO[f][0], `Price: $${a.p}–$${a.p * 2} · Delivery ${a.d}–${a.d + 1} days`], desc: ARTIST_INFO[f][1], actions: `<button class="chip g" data-chat="${f}">Message</button>${remove}` });
  if (s) return infoCard({ title: f, tag: s.price, meta: ["Commission style"], desc: s.f.join(" · "), actions: remove });
  return infoCard({ title: f, meta: ["Saved item"], desc: "", actions: remove });
}
/* ---------- requests sent to me: New > In progress > Delivered ---------- */
const drafts = {};
const stageOf = r => state.delivered[r.id] ? "Delivered" : state.answers[r.id] === "Accepted" ? "In progress" : state.answers[r.id] === "Declined" ? "Declined" : "New";
const priceOf = r => +r.b.split("–")[0].replace(/\D/g, "");
function requestCard(r) {
  const stage = stageOf(r), done = state.delivered[r.id], draft = drafts[r.id], img = draft || (done && done.img);
  const btn = (act, label, color) => `<button class="chip ${color}" data-req="${act}" data-id="${r.id}">${label}</button>`;
  const pick = label => `<label class="chip g pick">${label}<input type="file" accept="image/*" data-art="${r.id}" hidden></label>`;
  const actions = {
    "New": btn("accept", "Accept", "g") + btn("decline", "Decline", "r"),
    "In progress": draft ? btn("send", "Send to client", "g") + pick("Change") + btn("discard", "Discard", "r") : pick("Upload artwork") + btn("reset", "Cancel job", "r"),
    "Delivered": draft ? btn("send", "Send new version", "g") + btn("discard", "Discard", "r") : pick("Replace artwork"),
    "Declined": btn("reset", "Restore", "g")
  }[stage];
  const meta = ["From: " + r.n, "Sent: " + when(r.at), "Needed by: " + r.due];
  if (done) meta.push("Delivered: " + when(done.at));
  return infoCard({ cover: img ? `<div class="icover art-up"><img src="${img}" alt="Artwork for ${esc(r.title)}">${draft ? "<b>Preview · not sent yet</b>" : ""}</div>` : "",
    title: r.title, tag: r.b, meta, desc: r.t,
    actions: `<span class="status ${stage.replace(" ", "")}">${stage}</span>${actions}<button class="chip y" data-chat="${r.n}">Message</button>` });
}
const section = (title, cards, empty) => `<h3 class="sec">${title} <span>${cards.length}</span></h3><div class="cgrid">${cards.join("") || `<p class="mut">${empty}</p>`}</div>`;
const requestSections = () => [["New", "No new requests."], ["In progress", "Accept a request to start working on it."], ["Delivered", "Artwork you send will appear here."], ["Declined", "No declined requests."]]
  .map(([s, empty]) => section(s, INCOMING.filter(r => stageOf(r) === s).map(requestCard), empty)).join("");
$("#pbody").addEventListener("change", e => {
  const id = e.target.dataset.art, file = id && e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    drafts[id] = c.toDataURL("image/jpeg", .8); URL.revokeObjectURL(url); renderProfile("Requests");
  };
  img.onerror = () => toast("Please choose an image file (JPG or PNG)");
  img.src = url;
});
function handleRequest(act, id) {
  const r = INCOMING.find(x => x.id === id);
  let msg;
  if (act === "accept") { state.answers[id] = "Accepted"; msg = "Request accepted. It is now in progress."; }
  if (act === "decline") { state.answers[id] = "Declined"; msg = "Request declined"; }
  if (act === "reset") { if (state.answers[id] === "Accepted" && !confirm("Cancel this job?")) return; delete state.answers[id]; delete drafts[id]; msg = "Moved back to New"; }
  if (act === "discard") { delete drafts[id]; msg = "Upload discarded"; }
  if (act === "send") {
    const before = state.delivered[id];
    state.delivered[id] = { img: drafts[id], at: before ? before.at : new Date().toISOString() };
    if (!saveData()) { before ? state.delivered[id] = before : delete state.delivered[id]; return toast("Browser storage is full. Try a smaller image."); }
    delete drafts[id];
    let c = state.chats.find(x => x.n === r.n);
    if (!c) state.chats.unshift(c = { n: r.n, m: [] });
    c.m.push({ me: true, t: `Your commission "${r.title}" is ready. I have uploaded the artwork.`, at: new Date().toISOString() });
    renderMsgs(); msg = "Artwork sent to " + r.n;
  }
  const notes = { accept: ["✅", `You accepted "${r.title}" from ${r.n}`], decline: ["✖️", `You declined "${r.title}" from ${r.n}`], send: ["🎨", `Artwork for "${r.title}" was sent to ${r.n}`], reset: ["↩️", `"${r.title}" was moved back to New`] };
  if (notes[act]) notify(...notes[act], "Requests");
  saveData(); renderProfile("Requests"); toast(msg);
  if (act === "send") replyLater(r.n, "Thank you! I received the artwork.");
}

/* ---------- transactions: Pending and Completed ---------- */
function txCard(x, i) {
  if (typeof x === "string") x = { title: x, artist: "—", amount: 0, method: "—", at: null };
  const done = x.status === "Completed";
  return infoCard({ title: x.title, tag: x.amount ? peso(x.amount) : "", meta: ["You paid", "Artist: " + x.artist, ...(x.at ? ["Date: " + when(x.at)] : []), "Method: " + x.method], desc: x.desc || "",
    actions: `<span class="status ${done ? "Completed" : "Pending"}">${done ? "Completed" : "Pending"}</span>${done ? "" : `<button class="chip g" data-received="${i}">Mark as received</button>`}` });
}
function earnCard(r) {
  const done = state.delivered[r.id];
  return infoCard({ title: r.title, tag: peso(priceOf(r)), meta: ["You earn", "Client: " + r.n, done ? "Delivered: " + when(done.at) : "Needed by: " + r.due], desc: r.t,
    actions: `<span class="status ${done ? "Completed" : "Pending"}">${done ? "Completed" : "Pending"}</span>${done ? "" : `<button class="chip y" data-tab="Requests">Upload artwork</button>`}` });
}
function txSections() {
  const isDone = x => x.status === "Completed";
  const list = done => [
    ...INCOMING.filter(r => stageOf(r) === (done ? "Delivered" : "In progress")).map(earnCard),
    ...state.tx.map((x, i) => isDone(x) === done ? txCard(x, i) : "").filter(Boolean)
  ];
  return section("Pending", list(false), "Nothing pending.") + section("Completed", list(true), "Nothing completed yet.");
}

/* ---------- commissions I requested from artists ---------- */
const SAMPLE_DESC = {
  "Family portrait": "A warm portrait of the whole family for the living room.", "Mountain view": "A calm mountain landscape with pine trees and a lake.",
  "Night sky canvas": "A swirling night sky in deep blues and yellows.", "Garden painting": "A soft painting of a flower garden in the morning.",
  "Abstract poster": "A bold abstract poster with shapes and bright colors.", "Cubist avatar": "A profile avatar in a cubist style.",
  "Pencil portrait": "A detailed pencil portrait from a reference photo.", "Self-portrait study": "A colorful portrait with flowers in the background.",
  "Flower close-up": "A large close-up of a single bloom.", "Wave print": "A print of ocean waves in a woodblock style.",
  "Anniversary portrait": "A portrait of a couple as an anniversary gift.", "Forest landscape": "A quiet forest path with sunlight through the trees.",
  "Sunflower study": "A vase of sunflowers with thick, expressive strokes.", "Pond at dawn": "Water lilies on a pond in early morning light.",
  "Color composition": "A balanced composition of circles and lines.", "Face in shapes": "A face built from simple geometric shapes.",
  "Candlelight sketch": "A sketch with strong light and shadow from a candle.", "Floral self-portrait": "A portrait framed by bright tropical flowers.",
  "Desert bloom": "A white flower against warm desert colors.", "Mountain print": "A mountain in a simple Japanese print style."
};
let reqFilter = "All";
function myRequestCard({ x, i }) {
  const sample = x.desc === "Sample commission payment.", done = x.status === "Completed";
  const meta = ["Artist: " + x.artist, "Requested: " + when(x.at)];
  if (x.type) meta.push("Type: " + x.type); if (x.style) meta.push("Style: " + x.style); if (x.due) meta.push("Estimated date: " + dayBack(0, new Date(x.due + "T00:00")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }));
  meta.push("Method: " + x.method + (sample ? " · sample" : ""));
  return infoCard({ title: x.title, tag: peso(x.amount), meta, desc: (sample ? SAMPLE_DESC[x.title] : x.desc) || "No description added.",
    actions: `<span class="status ${done ? "Completed" : "Pending"}">${done ? "Completed" : "Pending · waiting for artwork"}</span>${done ? "" : `<button class="chip g" data-received="${i}">Mark as received</button>`}<button class="chip y" data-chat="${esc(x.artist)}">Message artist</button>` });
}
function myRequests() {
  const mine = state.tx.map((x, i) => ({ x, i })).filter(({ x }) => typeof x === "object" && x.artist !== "Diafy").sort((a, b) => new Date(b.x.at) - new Date(a.x.at));
  const is = f => mine.filter(({ x }) => f === "All" || (x.status === "Completed") === (f === "Completed"));
  return `<div class="row filters">${["All", "Pending", "Completed"].map(f => `<button class="chip ${f === reqFilter ? "y" : ""}" data-filter="${f}">${f} (${is(f).length})</button>`).join("")}<a class="chip g" href="#request">+ New request</a></div>
    <div class="cgrid">${is(reqFilter).map(myRequestCard).join("") || `<p class="mut">No ${reqFilter === "All" ? "" : reqFilter.toLowerCase() + " "}requests yet.</p>`}</div>`;
}

function renderProfile(tab) {
  state.tab = tab;
  $("#ptabs").innerHTML = TABS.map(t => `<button class="${t === tab ? "on" : ""}" data-tab="${t}">${t}</button>`).join("");
  const cards = {
    Uploads: () => state.posts.map(myPost),
    "My Requests": myRequests,
    Requests: requestSections,
    Learnt: () => LESSONS.map((l, i) => infoCard({ cover: cover("", `hsl(${i * 36},45%,40%)`, "✔ Completed"), title: l[0], meta: ["Category: " + l[1]], desc: l[2], actions: `<a class="chip y" href="#learn">More tutorials</a>` })),
    Favorited: () => [...state.favs].map(favCard),
    Transactions: txSections
  }[tab]();
  const empty = { Uploads: "No uploads yet. Post a request on the commission feed.", Favorited: "No favorites yet. Tap a heart to save one.", Transactions: "No transactions yet." }[tab];
  const grouped = typeof cards === "string";
  $("#pbody").className = grouped ? "" : cards.length ? (tab === "Uploads" ? "ulist" : "cgrid") : "card";
  $("#pbody").innerHTML = grouped ? cards : cards.join("") || `<p class="mut">${empty || "Nothing here yet."}</p>`;
  paintAvatars();
}
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.tab) renderProfile(d.tab);
  if (d.filter) { reqFilter = d.filter; renderProfile("My Requests"); }
  if (d.unfav) { state.favs.delete(d.unfav); saveData(); renderDashboard(); renderArtists(); renderProfile("Favorited"); }
  if (d.req) handleRequest(d.req, d.id);
  if (d.received) { const x = state.tx[+d.received]; if (typeof x === "object") { x.status = "Completed"; notify("📦", `You marked "${x.title}" as received`, "Transactions"); saveData(); renderProfile(state.tab); toast("Marked as received"); } }
});

/* ---------- analytics ---------- */
const TYPES = { Portrait: "#ff2d9b", Avatar: "#8a3dff", Sketch: "#f2d13b", Design: "#4ab3ff", Painting: "#52c26a" };
const REQ_TYPE = { r1: "Portrait", r2: "Avatar", r3: "Sketch", r4: "Design", r5: "Portrait", r6: "Design", r7: "Painting", r8: "Avatar", r9: "Painting", r10: "Sketch" };
const dayBack = (n, from = new Date()) => new Date(from.getFullYear(), from.getMonth(), from.getDate() - n);
const dayKey = d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const shortDay = d => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const total = list => list.reduce((s, x) => s + x.amount, 0);
let range = 7, picked = null;
/* 60 days of demo history, fixed to the day this account first got it */
function sampleEarnings() {
  const start = new Date(state.sampleStart), prices = [100, 300, 300, 450, 800, 800, 1200, 2000], names = ["Mika Santos", "Jared Cruz", "Alyssa Reyes", "Paolo Dizon", "Trisha Lim", "Rico Manalo"], types = Object.keys(TYPES), out = [];
  for (let i = 0; i < 60; i++) {
    const jobs = i === 0 ? 2 : [1, 2, 0, 1, 3, 1, 0][i % 7];
    for (let j = 0; j < jobs; j++) {
      const k = i * 3 + j * 5, day = dayBack(i, start);
      const at = i === 0 ? new Date(Math.max(day.getTime(), start.getTime() - (j + 1) * 60000)) : new Date(day.getTime() + (9 + j * 4) * 3600000);
      const type = types[(i + j * 2) % types.length];
      out.push({ at, amount: prices[k % prices.length], type, title: type + " commission", client: names[k % names.length], sample: true });
    }
  }
  return out;
}
function earnings() {
  const mine = INCOMING.filter(r => state.delivered[r.id]).map(r => ({ at: new Date(state.delivered[r.id].at), amount: priceOf(r), type: REQ_TYPE[r.id], title: r.title, client: r.n }));
  return [...mine, ...(state.showSample ? sampleEarnings() : [])].sort((a, b) => b.at - a.at);
}
/* entries from `days` days, ending `skip` days before today */
function between(list, days, skip = 0) {
  const keys = new Set(Array.from({ length: days }, (_, i) => dayKey(dayBack(i + skip))));
  return list.filter(x => keys.has(dayKey(x.at)));
}
function change(now, before, label) {
  if (!before) return `<em>Nothing earned ${label === "yesterday" ? label : "in the " + label}</em>`;
  const p = Math.round((now - before) / before * 100);
  return `<em class="${p > 0 ? "up" : p < 0 ? "down" : ""}">${p > 0 ? "▲" : p < 0 ? "▼" : "•"} ${Math.abs(p)}% vs ${label}</em>`;
}
const tile = (name, value, note) => `<div class="card2 tile"><span>${name}</span><b>${value}</b>${note}</div>`;
const meter = (label, value, max, color) => `<div class="meter"><div><span>${label}</span><b>${value.text}</b></div><i><u style="width:${max ? Math.min(100, value.n / max * 100) : 0}%${color ? ";background:" + color : ""}"></u></i></div>`;
const line = (left, sub, right) => `<div class="aline"><div><b>${esc(left)}</b><small>${esc(sub)}</small></div><span>${right}</span></div>`;
/* whole percentages that always add up to 100 */
function percents(values) {
  const sum = values.reduce((a, b) => a + b, 0); if (!sum) return values.map(() => 0);
  const raw = values.map(v => v / sum * 100), out = raw.map(Math.floor);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - out.reduce((a, b) => a + b, 0)).forEach(x => out[x[1]]++);
  return out;
}
function renderAnalytics() {
  if (!state.user) return;
  const all = earnings(), period = between(all, range), today = total(between(all, 1)), sum = total(period);
  const active = INCOMING.filter(r => stageOf(r) === "In progress");
  const paid = state.tx.filter(x => typeof x === "object" && (state.showSample || x.desc !== "Sample commission payment."));
  const spent = paid.filter(x => x.status === "Completed"), owed = paid.filter(x => x.status !== "Completed");
  $$("#aRange button").forEach(b => b.classList.toggle("on", +b.dataset.range === range));
  $("#aSample").checked = state.showSample;
  $("#aTiles").innerHTML =
    tile("Today", peso(today), change(today, total(between(all, 1, 1)), "yesterday")) +
    tile(`Last ${range} days`, peso(sum), change(sum, total(between(all, range, range)), `previous ${range} days`)) +
    tile("Daily average", peso(Math.round(sum / range)), `<em>Over ${range} days</em>`) +
    tile("Completed jobs", period.length, `<em>Average ${peso(period.length ? Math.round(sum / period.length) : 0)} per job</em>`) +
    tile("Pending earnings", peso(active.reduce((s, r) => s + priceOf(r), 0)), `<em>${active.length} job${active.length === 1 ? "" : "s"} in progress</em>`) +
    tile("Your spending", peso(total(spent)), `<em>All time completed · ${peso(total(owed))} pending</em>`);

  const days = Array.from({ length: range }, (_, i) => dayBack(range - 1 - i)).map(d => ({ d, k: dayKey(d), list: all.filter(x => dayKey(x.at) === dayKey(d)) }));
  const max = Math.max(0, ...days.map(x => total(x.list)));
  if (!days.some(x => x.k === picked)) picked = dayKey(new Date());
  $("#aDailyTitle").textContent = `Daily Earnings · last ${range} days`;
  $("#aDaily").innerHTML = `<div class="cols n${range}">${days.map(x => { const v = total(x.list);
    return `<button data-day="${x.k}" class="${x.k === picked ? "on" : ""}" title="${shortDay(x.d)}: ${peso(v)}" aria-label="${shortDay(x.d)}: ${peso(v)}"><b>${v ? peso(v) : "₱0"}</b><span><i style="height:${max ? v / max * 100 : 0}%"></i></span><small>${range > 7 ? x.d.getDate() : x.d.toLocaleDateString("en-US", { weekday: "short" }) + " " + x.d.getDate()}</small></button>`; }).join("")}</div>`;
  const sel = days.find(x => x.k === picked);
  $("#aDay").innerHTML = `<h5>${sel.d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · ${peso(total(sel.list))}</h5>` +
    (sel.list.map(x => line(x.title, x.client + (x.sample ? " · sample" : ""), peso(x.amount))).join("") || `<p class="mut">No earnings on this day.</p>`);

  $("#aGoal").value = state.goal;
  const left = state.goal - today;
  $("#aGoalOut").innerHTML = state.goal > 0 ? meter("Progress", { n: today, text: `${peso(today)} of ${peso(state.goal)}` }, state.goal) + `<p class="mut">${left > 0 ? peso(left) + " to go today." : "Goal reached today!"}</p>` : `<p class="mut">Enter an amount to set a daily goal.</p>`;

  const weeks = [3, 2, 1, 0].map(w => ({ label: `${shortDay(dayBack(w * 7 + 6))} – ${shortDay(dayBack(w * 7))}`, v: total(between(all, 7, w * 7)) }));
  $("#aWeeks").innerHTML = weeks.map(w => meter(w.label, { n: w.v, text: peso(w.v) }, Math.max(...weeks.map(x => x.v)))).join("");

  const types = Object.keys(TYPES).map(t => ({ t, v: total(period.filter(x => x.type === t)) })).filter(x => x.v), pc = percents(types.map(x => x.v));
  let at = 0;
  const stops = types.map(x => { const from = at; at += x.v / sum * 100; return `${TYPES[x.t]} ${from}% ${at}%`; }).join(",");
  $("#aTypes").innerHTML = types.length ? `<div class="pie" style="background:conic-gradient(${stops})"></div>` + types.map((x, i) => `<div class="legend"><i style="background:${TYPES[x.t]}"></i><span>${x.t}</span><b>${pc[i]}% · ${peso(x.v)}</b></div>`).join("") : `<p class="mut">No earnings in this period yet.</p>`;

  const count = s => INCOMING.filter(r => stageOf(r) === s).length;
  const yes = count("In progress") + count("Delivered"), answered = yes + count("Declined");
  $("#aStatus").innerHTML = ["New", "In progress", "Delivered", "Declined"].map(s => meter(s, { n: count(s), text: count(s) }, INCOMING.length)).join("") + `<p class="mut">Acceptance rate: ${answered ? Math.round(yes / answered * 100) + "%" : "no answers yet"}</p>`;

  const now = dayBack(0);
  $("#aDue").innerHTML = active.map(r => ({ r, left: Math.round((new Date(r.due) - now) / 86400000) })).sort((a, b) => a.left - b.left)
    .map(({ r, left }) => line(r.title, `${r.n} · due ${r.due}`, `<em class="${left < 3 ? "down" : ""}">${left < 0 ? "Overdue" : left === 0 ? "Due today" : left + (left === 1 ? " day" : " days")}</em>`)).join("")
    || `<p class="mut">No jobs in progress. Accept a request to see its deadline.</p>`;
  $("#aRecent").innerHTML = all.slice(0, 6).map(x => line(x.title, `${x.client} · ${shortDay(x.at)}${x.sample ? " · sample" : ""}`, peso(x.amount))).join("")
    || `<p class="mut">Send artwork for an accepted request to record your first earning.</p>`;
}
$("#v-analytics").addEventListener("click", e => {
  const r = e.target.closest("[data-range]"), d = e.target.closest("[data-day]");
  if (r) { range = +r.dataset.range; renderAnalytics(); }
  if (d) { picked = d.dataset.day; renderAnalytics(); }
});
$("#aSample").onchange = e => { state.showSample = e.target.checked; saveData(); renderAnalytics(); };
$("#aGoal").onchange = e => { state.goal = Math.max(0, Math.round(+e.target.value || 0)); saveData(); renderAnalytics(); };
$("#csvBtn").onclick = () => {
  const list = between(earnings(), range); if (!list.length) return toast("No earnings to download for this period");
  const rows = [["Date", "Title", "Client", "Type", "Amount (PHP)", "Source"], ...list.map(x => [dayKey(x.at), x.title, x.client, x.type, x.amount, x.sample ? "Sample" : "Delivered"])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n")], { type: "text/csv" }));
  a.download = `diafy-earnings-${range}-days.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/* ---------- notifications and badges ---------- */
const BASE_REQUESTS = INCOMING.length, BASE_INCOMING = INCOMING.slice();
let freshNotes = new Set();
function badge(name, n) { $$(`[data-badge="${name}"]`).forEach(e => { e.textContent = n > 9 ? "9+" : n; e.style.display = n ? "grid" : "none"; }); }
function updateBadges() {
  badge("notes", state.notes.filter(n => !n.read).length);
  badge("chat", state.chats.reduce((s, c) => s + (c.unread || 0), 0));
}
const noteRow = n => `<button class="msg note ${!n.read || freshNotes.has(n.id) ? "new" : ""}" data-note="${n.id}"><span class="nicon">${n.icon}</span><div><b>${esc(n.text)}</b><small>${when(n.at)}</small></div></button>`;
function renderNotes() {
  const empty = `<p class="mut">No notifications yet.</p>`;
  $("#notes").innerHTML = state.notes.slice(0, 4).map(noteRow).join("") || empty;
  $("#notesBody").innerHTML = state.notes.map(noteRow).join("") || empty;
  updateBadges();
}
function notify(icon, text, go) {
  if (!state.user) return;
  state.notes.unshift({ id: "n" + Date.now() + Math.random().toString(36).slice(2, 6), icon, text, at: new Date().toISOString(), go, read: false });
  state.notes.length = Math.min(state.notes.length, 50);
  saveData(); renderNotes();
}
function openNotes() {
  closePop(); freshNotes = new Set(state.notes.filter(n => !n.read).map(n => n.id));
  state.notes.forEach(n => n.read = true); saveData(); renderNotes(); open("#mNotes");
}
function closeNotes() { close("#mNotes"); freshNotes.clear(); renderNotes(); }
document.addEventListener("click", e => {
  if (e.target.closest("[data-notes]")) return openNotes();
  const row = e.target.closest("[data-note]"); if (!row) return;
  const n = state.notes.find(x => x.id === row.dataset.note); if (!n) return;
  n.read = true; saveData(); closeNotes(); if (n.go) goTab(n.go);
});
$("#notesClose").onclick = closeNotes;
$("#mNotes").onclick = e => { if (e.target.id === "mNotes") closeNotes(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#mNotes").classList.contains("on")) closeNotes(); });
window.addEventListener("hashchange", () => { if ($("#mNotes").classList.contains("on")) closeNotes(); });

/* ---------- simulated activity (demo only, there is no server) ---------- */
const NEW_REQUESTS = [
  { id: "r11", n: "Angela Chua", title: "Wedding illustration", t: "Can you illustrate our wedding photo?", b: "₱800 – ₱2,000", type: "Portrait" },
  { id: "r12", n: "Vince Ong", title: "Team mascot", t: "We need a mascot for our esports team.", b: "₱800 – ₱2,000", type: "Design" },
  { id: "r13", n: "Kyla Perez", title: "Plant sketch", t: "A simple sketch of my favorite plant.", b: "₱100 – ₱300", type: "Sketch" },
  { id: "r14", n: "Miguel Tan", title: "Profile avatar", t: "A cartoon avatar for my profile, please.", b: "₱300 – ₱800", type: "Avatar" },
  { id: "r15", n: "Ella Gomez", title: "City painting", t: "A painting of the city skyline at night.", b: "₱2,000+", type: "Painting" }
];
const REPLIES = ["Hi! Thanks for your message.", "That sounds good to me.", "Can you send me a sample first?", "Great, let us talk about the details."];
/* only the made-up demo users reply */
const canReply = n => [...PEOPLE_POSTS, ...INCOMING].some(p => p.n === n);
let timers = [];
function stopLive() { timers.forEach(clearTimeout); timers = []; }
function receive(name, text) {
  let c = state.chats.find(x => x.n === name);
  if (!c) state.chats.unshift(c = { n: name, m: [] });
  c.m.push({ me: false, t: text, at: new Date().toISOString() });
  const viewing = $("#mChat").classList.contains("on");
  if (!(viewing && state.chat === name)) { c.unread = (c.unread || 0) + 1; toast("New message from " + name); }
  renderMsgs(); if (viewing) renderChat(); saveData();
}
function replyLater(name, text) {
  if (!canReply(name)) return;
  timers.push(setTimeout(() => receive(name, text || REPLIES[Math.floor(Math.random() * REPLIES.length)]), 4000));
}
function newRequest() {
  const next = NEW_REQUESTS.find(r => !state.extra.some(x => x.id === r.id)); if (!next) return;
  const due = new Date(Date.now() + 14 * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const r = { ...next, at: new Date().toISOString(), due };
  state.extra.unshift(r); INCOMING.unshift(r); REQ_TYPE[r.id] = r.type;
  notify("📩", `${r.n} sent you a request: "${r.title}"`, "Requests"); toast("New request from " + r.n);
  if ($("#v-profile").classList.contains("on") && state.tab === "Requests") renderProfile("Requests");
  if ($("#v-analytics").classList.contains("on") && document.activeElement.id !== "aGoal") renderAnalytics();
}
function startLive() {
  timers.push(setTimeout(function tick() { newRequest(); timers.push(setTimeout(tick, 90000)); }, 15000));
  timers.push(setTimeout(() => receive("Mika Santos", "Hello! Are you free to take my commission?"), 30000));
}

/* ---------- my profile page and timeline ---------- */
const SAMPLE_WORKS = [["Morning Lake","A calm lake study in soft blues."],["City Lights","Night view painted with warm highlights."],["Quiet Garden","Flowers and leaves in loose brush strokes."],["Paper Cat","A simple character sketch."],["Golden Hour","Sunset colors over rooftops."],["Mountain Trail","Landscape practice with depth."],["Blue Portrait","A portrait using one color family."],["Market Day","Quick scene of a busy market."],["Ocean Dream","Abstract waves and shapes."],["First Logo","A clean logo exploration."]]
  .map((w, i) => ({ id: "s" + i, title: w[0], desc: w[1], at: `2026-11-${String(22 - i * 2).padStart(2, "0")}T10:00`, sample: true }));
const DEFAULT_INFO = { title: "Digital Art · Portraits", loc: "Philippines", mail: "", skills: "Drawing, Digital Art, Painting", bio: "Beginner artist who loves creating, learning and taking on commissions." };
let meFilter = "All";
const profileInfo = () => ({ name: (state.user || "Artist").replace(/^./, c => c.toUpperCase()), ...DEFAULT_INFO, ...state.info });
const myName = () => profileInfo().name;
function workItem(w) {
  return `<article class="card2 post-item"><header>${myAvatar()}<div><b>${esc(myName())}</b><small>${when(w.at)} · ${w.client ? "Delivered commission" : "Added a work"}${w.sample ? " · sample" : ""}</small></div></header>
    <div class="work" style="background:linear-gradient(135deg,hsl(${hue(w.title)},55%,45%),#14122e)">${w.img ? `<img src="${w.img}" alt="${esc(w.title)}">` : `<b>${esc(w.title)}</b>`}</div>
    <p><strong>${esc(w.title)}</strong>\n${esc(w.desc || "")}</p>${w.client ? "" : `<div class="acts"><button class="chip r" data-unwork="${w.id}">Delete</button></div>`}</article>`;
}
function renderMe() {
  if (!state.user) return;
  const i = profileInfo();
  const delivered = INCOMING.filter(r => state.delivered[r.id]).map(r => ({ title: r.title, desc: "Made for " + r.n, client: r.n, ...state.delivered[r.id] }));
  const works = [...state.works, ...delivered];
  $("#meName").textContent = i.name; $("#meHandle").textContent = `@${state.user} · ${i.title}`; $("#meBio").textContent = i.bio;
  $("#meInfo").innerHTML = [["Specialty", i.title], ["Location", i.loc], ["Email", i.mail], ["Level", "Beginner"]].map(([a, b]) => `<div class="info"><small>${a}</small><span>${esc(b || "Not added")}</span></div>`).join("")
    + `<div class="info"><small>Skills</small><div class="skills">${i.skills.split(",").map(s => s.trim()).filter(Boolean).map(s => `<em>${esc(s)}</em>`).join("") || "<span>Not added</span>"}</div></div>`;
  $("#meStats").innerHTML = [["Posts", state.posts.length], ["Works", works.length], ["Commissions delivered", delivered.length], ["Favorites", state.favs.size]].map(([a, b]) => `<div class="stat"><span>${a}</span><b>${b}</b></div>`).join("");
  const posts = state.posts.map(p => ({ at: p.at, html: myPost(p) })), art = works.map(w => ({ at: w.at, html: workItem(w) }));
  const sets = { All: [...posts, ...art], Posts: posts, Works: art };
  $("#meFilters").innerHTML = Object.keys(sets).map(k => `<button class="chip ${k === meFilter ? "y" : ""}" data-me="${k}">${k} (${sets[k].length})</button>`).join("");
  $("#timeline").innerHTML = sets[meFilter].sort((a, b) => new Date(b.at) - new Date(a.at)).map(x => x.html).join("") || `<p class="mut">Nothing on your timeline yet.</p>`;
  paintAvatars();
}
$("#v-me").addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.me) { meFilter = d.me; renderMe(); }
  if (d.unwork && confirm("Delete this work?")) { state.works = state.works.filter(w => w.id !== d.unwork); saveData(); renderMe(); toast("Work deleted"); }
});
$("#meEdit").onclick = () => {
  const i = profileInfo();
  Object.entries({ fName: i.name, fTitle: i.title, fLoc: i.loc, fMail: i.mail, fSkills: i.skills, fBio: i.bio }).forEach(([k, v]) => $("#" + k).value = v);
  $("#meForm").hidden = false; $("#fName").focus();
};
$("#meCancel").onclick = () => $("#meForm").hidden = true;
$("#meForm").onsubmit = e => {
  e.preventDefault(); const v = id => $("#" + id).value.trim();
  if (!v("fName")) return toast("Display name cannot be empty");
  state.info = { name: v("fName"), title: v("fTitle"), loc: v("fLoc"), mail: v("fMail"), skills: v("fSkills"), bio: v("fBio") };
  $("#meForm").hidden = true; saveData(); renderFeed(); renderMe(); notify("👤", "You updated your profile", ""); toast("Profile saved");
};
$("#workForm").onsubmit = e => {
  e.preventDefault();
  const title = $("#wTitle").value.trim(), desc = $("#wDesc").value.trim(), file = $("#wFile").files[0], owner = state.user;
  if (!title) return toast("Give your work a title");
  if (!file) return toast("Choose an image of your work");
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(url); if (state.user !== owner) return;
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    state.works.unshift({ id: "w" + Date.now(), title, desc, img: c.toDataURL("image/jpeg", .8), at: new Date().toISOString() });
    if (!saveData()) { state.works.shift(); return toast("Browser storage is full. Delete a work or use a smaller image."); }
    $("#workForm").reset(); notify("🖼️", `You added the work "${title}"`, ""); renderMe(); toast("Added to your timeline");
  };
  img.onerror = () => toast("Please choose an image file (JPG or PNG)");
  img.src = url;
};

/* ---------- saved data (kept in this browser, per username) ---------- */
const MORE_CHATS = [["Mika Santos","Hi! Did you see my portrait request?"],["Jared Cruz","Can you send a sample logo?"],["Alyssa Reyes","How long will a sketch take?"],["Bea Navarro","I can send our photo tonight."],["Kevin Tan","Do you draw anime avatars?"],["Nicole Ramos","Here is my dog’s name: Mochi."]];
const seedTime = i => `2026-12-0${i < 5 ? 3 : 2}T${20 - (i % 5) * 2}:00`;
const seedChats = () => [...MSGS.map((n, i) => [n, MSGSUB[i]]), ...MORE_CHATS].map(([n, t], i) => ({ n, m: [{ me: false, t, at: seedTime(i) }] }));
const lastTime = c => c.m.length ? new Date(c.m[c.m.length - 1].at).getTime() : Infinity;
function sortChats() { state.chats.sort((a, b) => lastTime(b) - lastTime(a)); }
function loadData() {
  let d = {};
  const fresh = state.fresh; state.fresh = false; state.blank = fresh;
  try { if (state.user && !fresh) d = JSON.parse(localStorage.getItem("diafy:" + state.user.toLowerCase())) || {}; } catch (e) {}
  state.blank = fresh || !!d.blank;
  state.favs = new Set(d.favs || []); state.tx = d.tx || []; state.sampleStart = d.sampleStart || new Date().toISOString(); state.goal = d.goal ?? 1000; state.showSample = d.showSample ?? !state.blank; picked = null; range = 7;
  state.answers = d.answers || {}; state.delivered = d.delivered || {};
  Object.keys(drafts).forEach(k => delete drafts[k]);
  state.posts = d.posts || []; state.chats = d.chats || (state.blank ? [] : seedChats()); state.avatar = d.avatar || "";
  if (!d.seeded && !state.blank) {
    state.posts.push(...SAMPLE_POSTS.map(p => ({ ...p })));
    state.favs = new Set([...state.favs, ...SAMPLE_FAVS]);
    state.tx.push(...SAMPLE_TX);
    state.chats.push(...seedChats().filter(s => !state.chats.some(c => c.n === s.n)));
  }
  if (!d.seededPending && !state.blank) state.tx.push(...SAMPLE_PENDING.map(x => ({ ...x })));
  const seeds = seedChats();
  state.chats.forEach(c => c.m.forEach(m => { if (!m.at) { const s = seeds.find(x => x.n === c.n); m.at = s ? s.m[0].at : seedTime(9); } }));
  state.info = d.info || {}; state.works = d.works || (state.blank ? [] : SAMPLE_WORKS.map(w => ({ ...w }))); meFilter = "All";
  $("#meForm").reset(); $("#workForm").reset();
  stopLive();
  state.extra = d.extra || [];
  INCOMING.length = 0; if (!state.blank) INCOMING.push(...BASE_INCOMING); INCOMING.unshift(...state.extra);
  state.extra.forEach(r => REQ_TYPE[r.id] = r.type);
  state.notes = d.notes || (state.blank ? [] : INCOMING.slice(0, 3).map(r => ({ id: r.id, icon: "📩", text: `${r.n} sent you a request: "${r.title}"`, at: r.at, go: "Requests", read: false })));
  if (!d.notes) [...state.chats].sort((a, b) => lastTime(b) - lastTime(a)).filter(c => c.m.length && !c.m[c.m.length - 1].me).slice(0, 2).forEach(c => c.unread = 1);
  state.editing = null; state.tab = null;
  $$(".postIn").forEach(i => i.value = "");
  renderDashboard(); renderArtists(); renderFeed(); renderMsgs(); renderNotes(); saveData();
  if (state.user) startLive();
}
function saveData() {
  if (!state.user) return;
  const { tx, info, works, notes, extra, sampleStart, goal, showSample, answers, delivered, posts, chats, avatar } = state;
  try { localStorage.setItem("diafy:" + state.user.toLowerCase(), JSON.stringify({ favs: [...state.favs], tx, info, works, notes, extra, sampleStart, goal, showSample, answers, delivered, posts, chats, avatar, seeded: true, seededPending: true, blank: state.blank }));     return true;
  } catch (e) { return false; }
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
    state.avatar = c.toDataURL("image/jpeg", .85); URL.revokeObjectURL(url); saveData(); renderFeed(); paintAvatars(); toast("Profile photo updated");
  };
  img.onerror = () => toast("That file is not an image");
  img.src = url; e.target.value = "";
};

/* ---------- commission feed ---------- */
const when = at => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
function myPost(p) {
  const editing = state.editing === p.id;
  return `<article class="card2 post-item">
      <header>${myAvatar()}<div><b>${esc(myName())}</b><small>${when(p.at)}${p.edited ? " · edited" : ""}</small></div></header>
      ${editing ? `<textarea class="editIn" rows="3" maxlength="500">${esc(p.t)}</textarea>` : `<p>${esc(p.t)}</p>`}
      <div class="acts">${editing ? `<button class="chip g" data-save="${p.id}">Save</button><button class="chip" data-cancel>Cancel</button>`
        : `<button class="chip y" data-edit="${p.id}">Edit</button><button class="chip r" data-del="${p.id}">Delete</button>`}</div></article>`;
}
function renderFeed() {
  const mine = state.posts.map(p => ({ at: p.at, html: myPost(p) }));
  const others = PEOPLE_POSTS.map(p => ({ at: p.at, html: `<article class="card2 post-item">
      <header>${avatar(p.n)}<div><b>${p.n}</b><small>${when(p.at)}</small></div><span class="price-tag">${p.b}</span></header>
      <p>${p.t}</p><div class="acts"><button class="chip g" data-chat="${p.n}" data-about="${p.t}">Message</button></div></article>` }));
  const all = [...mine, ...others].sort((a, b) => new Date(b.at) - new Date(a.at)).map(x => x.html).join("");
  $$(".feed").forEach(f => f.innerHTML = all);
  paintAvatars();
  if ($("#v-profile").classList.contains("on")) renderProfile(state.tab || "Uploads");
  if ($("#v-me").classList.contains("on")) renderMe();
}
function addPost(input) {
  const t = input.value.trim(); if (!t) return toast("Write your request first");
  state.posts.unshift({ id: Date.now(), t, at: new Date().toISOString() });
  input.value = ""; saveData(); renderFeed(); notify("📝", `Your request was posted: "${t}"`, "Uploads"); toast("Posted to the commission feed");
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
    if (t !== p.t) { p.t = t; p.edited = true; notify("✏️", `You edited your post: "${t}"`, "Uploads"); }
    state.editing = null; saveData(); renderFeed();
  }
  if (d.del && confirm("Delete this post?")) { state.posts = state.posts.filter(x => x.id !== +d.del); saveData(); renderFeed(); notify("🗑️", "You deleted a post", "Uploads"); toast("Post deleted"); }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("postIn")) addPost(e.target); });

/* ---------- messages ---------- */
const lastText = c => { const m = c.m[c.m.length - 1]; return m ? (m.me ? "You: " : "") + m.t : "No messages yet"; };
const shortTime = at => { const d = new Date(at); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
const chatRow = c => `<button class="msg" data-chat="${esc(c.n)}">${avatar(c.n)}<div><b>${esc(c.n)}</b><small>${esc(lastText(c))}</small></div><time>${c.m.length ? shortTime(c.m[c.m.length - 1].at) : ""}${c.unread ? `<i class="count y">${c.unread}</i>` : ""}</time></button>`;
function renderMsgs() { sortChats(); updateBadges(); }
function renderChat() {
  sortChats();
  const c = state.chats.find(x => x.n === state.chat);
  if (c && c.unread) { c.unread = 0; saveData(); updateBadges(); }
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
  $("#chatIn").value = ""; saveData(); renderChat(); renderMsgs(); replyLater(c.n);
};
$("#chatBack").onclick = () => { state.chats = state.chats.filter(c => c.m.length); openChat(); };
$("#chatClose").onclick = closeChat;
$("#mChat").onclick = e => { if (e.target.id === "mChat") closeChat(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#mChat").classList.contains("on")) closeChat(); });
window.addEventListener("hashchange", () => { if ($("#mChat").classList.contains("on")) closeChat(); });
/* save after favorites and payments change */
document.addEventListener("click", e => { if (e.target.dataset.f) saveData(); });

/* ---------- init ---------- */
loadData(); renderAuth(); renderLearn(); route();