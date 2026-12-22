/* ===== Student Dashboard ===== */
let LG = null;   // "in" = Sign in, "up" = Sign up
function loginView(msg = "") {
  const bn = isBn(), T = (b, e) => (bn ? b : e), crm = !!window.NPCRM;
  if (!crm) LG = "up"; else if (!LG) LG = Object.keys(store.get(USERS, {})).length ? "in" : "up";   // এই ডিভাইসে আগে কেউ ছিল → Sign in আগে
  $("#dash").innerHTML = `
    <section class="login card">
      <img src="images/logo.svg" alt="NovaPath">
      <h1 style="font-size:1.7rem">${t("d.loginT")}</h1><p class="muted">${t("d.loginS")}</p>
      ${crm ? `<div class="chips" style="justify-content:center"><button type="button" data-lg="in" class="${LG === "in" ? "on" : ""}">${T("Sign in — আগের অ্যাকাউন্ট", "Sign in")}</button><button type="button" data-lg="up" class="${LG === "up" ? "on" : ""}">${T("Sign up — নতুন", "Sign up — new")}</button></div>` : ""}
      ${LG === "in" ? `<form id="inForm" novalidate>
        <label class="fld"><span>${T("মোবাইল নাম্বার বা Student ID", "Mobile number or Student ID")}</span><input id="inId" required autocomplete="username" inputmode="text" placeholder="017XXXXXXXX / NP1001"></label>
        <label class="fld"><span>${T("PIN (৬ সংখ্যা)", "PIN (6 digits)")}</span><input id="inPin" required type="password" inputmode="numeric" maxlength="6" autocomplete="current-password"></label>
        <p class="err" id="lgErr" role="alert">${esc(msg)}</p>
        <button class="btn btn-primary btn-lg wide">${icon("user")} Sign in</button>
        <p class="center" style="margin:12px 0 0"><button type="button" class="btn-link" id="forgot">${T("PIN ভুলে গেছেন?", "Forgot your PIN?")}</button></p>
        <div id="forgotBox" hidden class="lock-note" style="margin-top:10px;text-align:left">${T("নিরাপত্তার জন্য নতুন PIN শুধু আমাদের অফিস থেকে দেওয়া হয়। নিচের বোতামে WhatsApp করুন; আপনার নাম্বার মিলিয়ে আমরা নতুন PIN পাঠিয়ে দেব।", "For your safety a new PIN is issued only by our office. Message us on WhatsApp; we will verify your number and send a new PIN.")}
          <p style="margin:10px 0 0"><a class="btn btn-primary sm" id="forgotWa" target="_blank" rel="noopener" href="#">${icon("chat")} WhatsApp</a></p></div>
      </form>` : `<form id="lgForm" novalidate>
        <label class="fld"><span>${t("v.name")}</span><input id="lgName" required autocomplete="name"></label>
        <label class="fld"><span>${t("v.mobile")}</span>${phoneInput("lgPhone")}</label>
        <p class="err" id="lgErr" role="alert">${esc(msg)}</p>
        <button class="btn btn-primary btn-lg wide">${icon("user")} ${crm ? T("অ্যাকাউন্ট খুলুন — ফ্রি", "Create my account — free") : t("d.login")}</button>
      </form>
      <p class="mini muted" style="margin-top:12px">${crm ? T("অ্যাকাউন্ট খুললে একটা Student ID আর PIN পাবেন। পরে যেকোনো ফোন থেকে নাম্বার + PIN দিয়ে ঢুকতে পারবেন।", "You will get a Student ID and a PIN. Later you can sign in from any phone with your number + PIN.") : t("d.loginN")}</p>`}
    </section>`;
  $$("[data-lg]").forEach((b) => (b.onclick = () => { LG = b.dataset.lg; loginView(); }));
  const err = (m) => ($("#lgErr").textContent = m);
  if ($("#inForm")) {
    $("#forgot").onclick = () => { const box = $("#forgotBox"); box.hidden = !box.hidden; $("#forgotWa").href = waLink(T("আমি আমার NovaPath Student PIN ভুলে গেছি। আমার মোবাইল নাম্বার / Student ID: ", "I forgot my NovaPath Student PIN. My mobile number / Student ID: ") + $("#inId").value.trim()); };
    $("#inForm").onsubmit = async (e) => {
      e.preventDefault();
      const id = $("#inId").value.trim(), pin = $("#inPin").value.trim(), btn = e.target.querySelector("button.btn-primary");
      if (id.length < 5) return err(T("মোবাইল নাম্বার বা Student ID লিখুন", "Enter your mobile number or Student ID"));
      if (!/^\d{6}$/.test(pin)) return err(T("PIN ৬ সংখ্যার", "The PIN has 6 digits"));
      btn.disabled = true;
      try {
        const r = await NPCRM.login(id, pin);
        if (!r) { btn.disabled = false; return err(T("নাম্বার/ID বা PIN মিলছে না। আবার দেখে লিখুন।", "Number/ID or PIN does not match.")); }
        loginUser(r.name, r.phone || id, { id: r.sid, pin, crm: true, crmV: CRM_V }); NPCRM.remember(r.sid, pin); LG = null; render();
      } catch (ex) { btn.disabled = false; err(/locked/.test(ex.message) ? T("অনেকবার ভুল PIN দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।", "Too many wrong tries. Please try again in 15 minutes.") : T("সংযোগে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন।", "Connection problem. Please try again shortly.")); }
    };
    return;
  }
  $("#lgForm").onsubmit = async (e) => {
    e.preventDefault();
    const n = $("#lgName").value.trim(), p = readPhone("lgPhone");
    if (n.length < 2) return err(t("err.name"));
    if (!validPhone(p)) return err(t("err.phone"));
    const isNew = !(store.get(USERS, {}))[normPhone(p)];
    if (!crm) { loginUser(n, p); if (isNew) sendLead("new_visitor", { name: n, phone: p, source: "dashboard" }); return render(); }
    const btn = e.target.querySelector("button"); btn.disabled = true;
    let r;
    try { r = await NPCRM.lead({ name: n, phone: p, source: "Website dashboard" }); }       // আগে CRM-এ দেখে নেওয়া: নাম্বারটা নতুন কি না
    catch { btn.disabled = false; return err(T("সংযোগে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন।", "Connection problem. Please try again shortly.")); }
    if (r.existing) {                   // এই নাম্বারে আগে থেকেই অ্যাকাউন্ট → PIN ছাড়া ঢোকা যাবে না
      LG = "in"; loginView(T("এই নাম্বারে আগে থেকেই অ্যাকাউন্ট আছে। PIN দিয়ে Sign in করুন (PIN না থাকলে “PIN ভুলে গেছেন?” চাপুন)।", "This number already has an account. Sign in with your PIN (tap “Forgot your PIN?” if you don't have one)."));
      $("#inId").value = p; return;
    }
    const cu = loginUser(n, p, { id: r.sid, pin: r.pin, crm: true, crmV: CRM_V }); NPCRM.remember(r.sid, r.pin);
    if (isNew) { sendLead("new_visitor", { name: cu.name, phone: cu.phone, source: "dashboard" }); fbLead(cu, "dashboard"); }
    LG = null; render();
    if (cu && cu.pin) toast(T(`অ্যাকাউন্ট তৈরি হয়েছে! ID ${cu.id}, PIN ${cu.pin} — লিখে রাখুন`, `Account created! ID ${cu.id}, PIN ${cu.pin} — note it down`));
  };
}
function apptInfo(a) {
  const [hm, ap] = a.time.split(" "); let [h, m] = hm.split(":").map(Number); if (ap === "PM" && h !== 12) h += 12;
  const when = new Date(`${a.date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`), diff = when - new Date();
  const d = new Date(a.date + "T00:00");
  const mode = t({ office: "v.office", phone: "v.phone", video: "v.video" }[a.mode] || "v.office");
  const label = `${mode} — ${DAYS_LONG[LANG][d.getDay()]}, ${num(d.getDate())} ${MONTHS[LANG][d.getMonth()]}, ${isBn() ? num(a.time) : a.time}`;
  if (diff < 0) return { label, left: null };
  const dd = Math.floor(diff / 864e5), hh = Math.floor((diff % 864e5) / 36e5);
  return { label, left: dd > 0 ? t("d.left", { d: num(dd), h: num(hh) }) : t("d.leftH", { h: num(hh) }) };
}
/* ---------- এক পাতায় Student portal: CRM-এর ফাইলের অবস্থা (আবেদন, ভিসা, কাগজ জমা, পেমেন্ট) এখানেই ---------- */
let PF = null, PF_KEY = "";
function portalOrigin() { try { return new URL(NPCRM.portalUrl(), location.href).origin; } catch (e) { return location.origin; } }
function setupPortal(u) {
  const box = $("#dPortal"); if (!box) return;
  const key = u && window.NPCRM && u.id && u.pin ? u.id + "|" + u.pin : "";
  if (!key) { box.hidden = true; box.innerHTML = ""; PF = null; PF_KEY = ""; return; }
  if (PF && PF_KEY === key) { PF.contentWindow && PF.contentWindow.postMessage({ np: "dash", lang: LANG }, portalOrigin()); $("#dpT").textContent = isBn() ? "📂 আমার ফাইলের অবস্থা" : "📂 My file status"; return; }
  PF_KEY = key; box.hidden = false;
  box.innerHTML = `<div class="d-portal-h"><h2 id="dpT">${isBn() ? "📂 আমার ফাইলের অবস্থা" : "📂 My file status"}</h2><span class="d-portal-load" id="dpLoad">${isBn() ? "লোড হচ্ছে…" : "Loading…"}</span></div>
    <iframe id="pFrame" title="Student portal" src="${esc(NPCRM.portalUrl())}?embed=1&lang=${LANG}" style="height:420px"></iframe>`;
  PF = $("#pFrame", box);
}
window.addEventListener("message", (e) => {
  const m = e.data || {}; if (m.np !== "portal" || !PF || e.source !== PF.contentWindow || e.origin !== portalOrigin()) return;
  const u = getUser(), box = $("#dPortal");
  if (m.ready && u) PF.contentWindow.postMessage({ np: "dash", sid: u.id, pin: u.pin, lang: LANG }, portalOrigin());
  if (m.h) PF.style.height = Math.max(200, m.h) + "px";
  if (m.state === "ok" || m.state === "kicked") { const l = $("#dpLoad"); if (l) l.hidden = true; }   // kicked = অন্য ডিভাইসে লগইন (পোর্টালের ভেতরে বার্তা দেখায়)
  if (m.state === "none") { box.hidden = true; }      // এই student-এর পোর্টাল চালু নেই (বা অফিস বন্ধ করেছে) — শুধু ড্যাশবোর্ড দেখাবে
  if (m.top) box.scrollIntoView({ behavior: "smooth", block: "start" });
});
function render() {
  const u = getUser();
  if (!u) { $("#dash2").innerHTML = ""; setupPortal(null); return loginView(); }
  const lvl = eduKey(u.eduLevel) || eduKey(u.elig?.inp?.edu);
  const DOCS = lvl ? DOCS_BY_LEVEL[lvl] : [];
  const docs = u.docs || {}, docDone = DOCS.filter((d) => docs[d.id]).length;
  const DOC_CHECKLIST = DOCS.length ? DOCS : [null];
  const tasks = [
    ["t.profile", true], ["t.elig", !!u.elig, "eligibility.html"], ["t.quiz", !!u.quiz, "eligibility.html#quiz"],
    ["t.save", (u.saved || []).length > 0, "universities.html"], ["t.book", !!u.appt, "visit.html"], ["t.docs", docDone === DOC_CHECKLIST.length],
  ];
  const pct = Math.round((tasks.filter((x) => x[1]).length / tasks.length) * 100);
  const stage = u.appt ? 1 : 0, ap = u.appt ? apptInfo(u.appt) : null;
  const saved = ALLPROGS.filter((p) => (u.saved || []).includes(p.id));
  $("#dash").innerHTML = `
    <section class="d-hero card">
      <div class="d-ring" id="dRing" style="--v:0" title="EMGS"><div><b>—</b><small>EMGS</small></div></div>
      <div><span class="kicker">${t("d.hi")}</span><h1>${esc(u.name || "")}</h1>
        <p class="uid">${t("d.uid")}: <b>${esc(u.id || "")}</b></p><p class="d-yt" id="dYT" hidden></p><p class="muted" style="margin:.2em 0">${icon("phone")} ${esc(u.phone)}${lvl ? ` · ${icon("cap")} ${esc(EDU_LABEL[lvl])}` : u.eduLevel === "parent" ? ` · ${t("gate.parent")}` : ""}</p>
        <p style="margin:0">${isBn() ? "নিচে আপনার ফাইলের অবস্থা দেখুন — বাকি সব উপরের মেনুতে।" : "See your file status below — everything else is in the menu above."}</p></div>
      <button class="btn btn-line sm d-out" id="logout">${t("d.logout")}</button>
    </section>
    ${u.id ? `<p class="d-idline">${icon("user")} ID: <b>${esc(u.id)}</b>${u.pin ? ` · PIN: <b>${esc(u.pin)}</b> <span class="muted">— ${isBn() ? "লিখে রাখুন, অন্য ফোন থেকে ঢুকতে লাগবে" : "note it down for other devices"}</span>` : ""}</p>` : ""}
    <section class="d-next ${u.appt ? "has" : ""}">
      ${u.appt ? `<div><span class="kicker">${t("d.apptK")}</span><h2>${esc(ap.label)}</h2><p>${ap.left ? icon("clock") + " <b>" + ap.left + "</b>" : t("d.past")}</p><p class="mini">${t("v.bring")}</p></div>
        <div class="d-next-act"><a class="btn btn-gold" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CONFIG.mapQuery)}">${icon("map")} ${t("d.dir")}</a><a class="btn btn-ghost" href="visit.html">${t("d.change")}</a></div>`
      : `<div><span class="kicker">${t("d.nextK")}</span><h2>${t("d.nextT")}</h2><p>${t("d.nextS")}</p><p class="mini">${icon("map")} ${esc(L(CONFIG.address))}</p></div>
        <div class="d-next-act"><a class="btn btn-gold btn-lg" href="visit.html">${icon("calendar")} ${t("d.bookNow")}</a></div>`}
    </section>
`;
  $("#dash2").innerHTML = "";   /* v1.3: নিচের To-do, Eligibility, Documents, Saved, Journey সরানো — এগুলো উপরের মেনুতে আছে */
  /* EMGS % (ফি জমা হলে) — CRM না পেলে কিছু দেখায় না, পেজ ঠিকই চলে */
  /* v1.3: উপরের গোল ঘরে EMGS % (CRM-এ প্রতিদিন সকালে EMGS থেকে আসে) */
  if (window.NPCRM && NPCRM.emgs && u.id && u.pin) NPCRM.emgs(u.id, u.pin).then((e) => {
    const el = $("#dRing"); if (!el) return;
    const p = e && e.show && e.percent != null ? Math.max(0, Math.min(100, +e.percent)) : null;
    el.style.setProperty("--v", p == null ? 0 : p);
    el.title = e && e.status ? "EMGS — " + e.status : "EMGS";
    const yt = $("#dYT"); if (yt && p != null) { yt.hidden = false; yt.innerHTML = `EMGS — ${isBn() ? "গতকাল" : "Yesterday"} <b>${e.yesterday == null ? "—" : num(e.yesterday) + "%"}</b> · ${isBn() ? "আজ" : "Today"} <b>${num(p)}%</b>`; }
    el.innerHTML = `<div><b>${p == null ? "—" : num(p) + "%"}</b><small>${p != null ? "EMGS" : e && !e.show ? (isBn() ? "EMGS চলছে" : "EMGS in progress") : (isBn() ? "EMGS শুরু হয়নি" : "EMGS not started")}</small></div>`;
  });
  /* v1.3: নাম/ফোন CRM থেকে টাটকা আনা — CRM-এ বদলালে এখানেও বদলায় (আগে login-এর সময়ের পুরনো কপি দেখাত) */
  if (window.NPCRM && u.crm && u.id && u.pin) NPCRM.login(u.id, u.pin).then((r) => {
    if (!r || getUser()?.id !== u.id) return;
    const ph = r.phone ? normPhone(r.phone) : u.phone, nm = r.name || u.name;
    if (ph === u.phone && nm === u.name) return;
    const all = store.get(USERS, {}); if (ph !== u.phone) delete all[u.phone]; store.set(USERS, all);
    saveUser({ ...u, name: nm, phone: ph }); render();
  }).catch(() => {});
  setupPortal(u);
  $("#logout").onclick = () => { setupPortal(null); store.del(CUR); if (window.NPCRM) NPCRM.forget(); LG = "in"; render(); };   // লগআউটের পর Sign in / Sign up দুটোই দেখায়
  $$("[data-doc]").forEach((c) => c.addEventListener("change", () => { const d = { ...(getUser().docs || {}) }; d[c.dataset.doc] = c.checked; updateUser({ docs: d }); render(); }));
  $("#lvChips")?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { updateUser({ eduLevel: b.dataset.v }); render(); } });
  $$("[data-rm]").forEach((b) => b.addEventListener("click", () => { updateUser({ saved: (getUser().saved || []).filter((x) => x !== b.dataset.rm) }); render(); }));
}
document.addEventListener("DOMContentLoaded", render);
document.addEventListener("np:lang", render);
