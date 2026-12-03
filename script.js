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
const FEATURED = [["Edvard Munch","The Scream","#d9622b"],["Johannes Vermeer","Girl with a Pearl Earring","#1f3d6e"],["Gustav Klimt","The Kiss","#c9a227"]];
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
const PROTECTED = ["dashboard", "request", "profile"];
function route() {
  let v = location.hash.slice(1) || "home";
  if (!$("#v-" + v)) v = "home";
  if (PROTECTED.includes(v) && !state.user) { toast("Please log in first"); v = "login"; }
  $$(".view").forEach(el => el.classList.toggle("on", el.id === "v-" + v));
  $$("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
  if (v === "profile") renderProfile(state.tab || "Uploads");
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- auth ---------- */
let signup = false;
function renderAuth() {
  $("#authArea").innerHTML = state.user
    ? `<a class="btn" href="#profile">@${state.user}</a> <button class="btn" id="out">Log out</button>`
    : `<a class="btn" href="#login">Log in</a>`;
  $$(".uname").forEach(e => e.textContent = state.user || "Artist");
  const out = $("#out"); if (out) out.onclick = () => { state.user = null; renderAuth(); location.hash = "home"; toast("Logged out"); };
}
$("#swLink").onclick = e => {
  e.preventDefault(); signup = !signup;
  $("#loginTitle").textContent = $("#lBtn").textContent = signup ? "Sign up" : "Login";
  $("#swText").textContent = signup ? "Already have an account?" : "Don’t have an account?";
  $("#swLink").textContent = signup ? "Log in" : "Sign up";
};
$("#lBtn").onclick = () => {
  const em = $("#lEmail").value.trim(), pw = $("#lPass").value;
  if (!/^\S+@\S+\.\S+$/.test(em)) return toast("Enter a valid email");
  if (pw.length < 4) return toast("Password must be at least 4 characters");
  state.user = em.split("@")[0]; renderAuth();
  $("#okTitle").textContent = signup ? "Account Created!" : "Login Successful!"; open("#mOk");
};
$("#okBtn").onclick = () => { close("#mOk"); location.hash = "dashboard"; };

/* ---------- dashboard ---------- */
function renderDashboard() {
  $("#featured").innerHTML = FEATURED.map((f, i) => `<div class="card"><button class="heart" data-f="f${i}">♥</button><b>${f[0]}</b>
    <div class="thumb" style="background:linear-gradient(160deg,${f[2]},#14122e)"></div><span class="mut">${f[1]}</span></div>`).join("");
  $("#msgs").innerHTML = MSGS.map(m => `<div class="row" style="padding:6px 0"><span style="width:28px;height:28px;border-radius:50%;background:var(--pink);display:inline-block"></span>${m}</div>`).join("");
  $("#quote").textContent = QUOTES[new Date().getDate() % QUOTES.length];
  $("#bars").innerHTML = [30, 45, 62, 90].map((w, i) => `<div class="mut" style="font-size:.8rem">Week ${i + 1} · ${peso(w * 100)}</div><div class="bar" style="width:${w}%"></div>`).join("");
}

/* ---------- marketplace ---------- */
function renderArtists() {
  const q = $("#q").value.toLowerCase(), k = $("#sort").value;
  const list = ARTISTS.filter(a => (a.n + a.s).toLowerCase().includes(q))
    .sort((a, b) => k === "rating" ? b.r - a.r : a[k] - b[k]);
  $("#artists").innerHTML = list.map(a => `<div class="card">
    <button class="heart ${state.favs.has(a.n) ? "on" : ""}" data-f="${a.n}">♥</button><b>${a.n}</b><div>${"★".repeat(a.r)}</div>
    <div class="thumb" style="background:linear-gradient(160deg,${a.c},#14122e)"></div>
    <div class="mut" style="font-size:.85rem">${a.s}<br>Price: $${a.p}–$${a.p * 2} · Delivery ${a.d}–${a.d + 1} days</div>
    <div class="row" style="margin-top:10px"><button class="btn y" data-view="${a.n}">View</button><button class="btn g" data-hire="${a.n}">Hire</button></div></div>`).join("")
    || `<p class="mut">No artists match your search.</p>`;
  $("#rArtist").innerHTML = ARTISTS.map(a => `<option>${a.n}</option>`).join("");
}
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.f) { const f = t.dataset.f; state.favs.has(f) ? state.favs.delete(f) : state.favs.add(f); t.classList.toggle("on"); }
  if (t.dataset.hire) { $("#rArtist").value = t.dataset.hire; location.hash = "request"; }
  if (t.dataset.view) toast(t.dataset.view + " – portfolio coming soon");
});
$("#q").oninput = $("#sort").onchange = renderArtists;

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
