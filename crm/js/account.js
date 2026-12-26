/* ===== v1.4: Billing & upgrade + Who logged in ===== */
(() => {
const CRM = window.CRM, { S } = CRM;
const { esc, $, fmtD, fmtDT, money, pill, av, toast, rerender, modal, table, on, printDoc, ic } = CRM.ui;

/* ---------- Billing ---------- */
const PLANS = [
  ["own", "Your own CRM", "Bought once. It never stops, even if you take no monthly plan.", ["Website, CRM and Student Portal", "Website chat in the Inbox", "All staff logins", "Your data stays yours"]],
  ["care", "Care", "For offices that want someone to look after it.", ["New versions installed for you", "Backup checked every month", "Help on WhatsApp"]],
  ["inbox", "Social Inbox", "All customer messages in one place.", ["Everything in Care", "WhatsApp, Messenger and Instagram in the Inbox", "Every new message becomes a lead"]],
];
const NAMES = { own: "Your own CRM", care: "Care", inbox: "Social Inbox", business: "Business", premium: "Premium package" };
const PST = { pending: ["Being checked", "amber"], paid: ["Paid", "green"], rejected: ["Not found", "red"] };

/* মেয়াদ শেষের আগে-পরে উপরে ছোট বার্তা (Billing, Integrations, Inbox) */
CRM.billBar = () => {
  const b = S.bill(); if (!b || !b.state) return "";
  const { k, left } = S.billState(), link = location.hash.startsWith("#/billing") ? "" : ' <a href="#/billing">Open Billing →</a>', n = NAMES[b.state.plan];
  if (k === "due") return `<div class="bill-bar"><b>${n} ends ${left === 0 ? "today" : `in ${left} day${left === 1 ? "" : "s"}`}.</b>${link}</div>`;
  if (k === "grace") return `<div class="bill-bar"><b>${n} ended ${-left} day${left === -1 ? "" : "s"} ago.</b> It keeps working for ${b.state.grace_days + left} more day${b.state.grace_days + left === 1 ? "" : "s"}.${link}</div>`;
  if (k === "paused") return `<div class="bill-bar bad"><b>${n} is paused.</b> ${b.state.plan === "inbox" ? "New messages are still saved, but you cannot reply from the CRM. " : ""}Everything else works as usual.${link}</div>`;
  return "";
};

function pay(item, price) {
  const B = S.BILL, one = item === "premium", ways = Object.entries(B.pay || {});
  const m = modal(one ? "Upgrade to Premium" : `${NAMES[item]} — choose and pay`, `<form id="bp">
    ${one ? "<p>One-time payment. You pay only the difference from the Business package.</p>" : `<div class="bill-mo" role="radiogroup" aria-label="How many months">${[1, 3, 6, 12].map((n, i) => `<label><input type="radio" name="mo" value="${n}" ${i ? "" : "checked"}><span><b>${n} month${n > 1 ? "s" : ""}</b><small>${money(price * n)}</small></span></label>`).join("")}</div>`}
    <h4>1. Send <span id="bpA">${money(price)}</span></h4><ul class="bill-ways">${ways.map(([w, n]) => `<li><b>${esc(w)}</b> ${n ? `<span class="mono">${esc(n)}</span>` : `<span class="muted">Ask ${esc(B.seller)}: ${esc(B.sellerPhone)}</span>`}</li>`).join("")}</ul>
    <h4>2. Tell us about the payment</h4><div class="fgrid"><label class="fld"><span>Paid with</span><select name="method">${ways.map(([w]) => `<option>${esc(w)}</option>`).join("")}</select></label>
      <label class="fld"><span>Transaction ID</span><input name="trx" required minlength="6" maxlength="40" autocomplete="off" placeholder="from the payment SMS"></label></div>
    ${S.LIVE ? "" : '<p class="muted mini">Demo: send no money. Type any 6 letters or numbers.</p>'}<p class="err"></p>
    <div class="modal-f"><button type="button" class="btn btn-line" data-x>Cancel</button><button class="btn btn-primary">I have paid</button></div></form>`);
  const f = $("#bp", m.body), mo = () => (one ? 1 : +f.mo.value); $("[data-x]", m.body).onclick = () => m.close();
  f.onchange = () => ($("#bpA", m.body).textContent = money(price * mo()));
  f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector(".btn-primary"); b.disabled = true;
    try { await S.billPay(item, mo(), f.method.value, f.trx.value); m.close(); toast(`Sent to ${S.BILL.seller} for checking ✓`, "ok"); rerender(); } catch (ex) { $(".err", f).textContent = ex.message; b.disabled = false; } };
}
function decide(p) {
  const m = modal("Confirm this payment", `<form id="bd"><p><b>${money(p.amount)}</b> · ${esc(p.method)} · <span class="mono">${esc(p.trx)}</span><br><span class="muted">${esc(NAMES[p.item])}${p.item === "premium" ? "" : ` × ${p.months} month${p.months > 1 ? "s" : ""}`}</span></p>
    <p class="muted">For ${esc(S.BILL.seller)} only. Check that the money has really arrived first.</p>
    ${S.LIVE ? '<label class="fld"><span>Seller key</span><input name="key" type="password" required autocomplete="off"></label>' : '<p class="muted mini">Demo: no key is needed. In the real CRM the office cannot confirm its own payment.</p>'}<p class="err"></p>
    <div class="modal-f"><button class="btn btn-bad" value="no">Not received</button><button class="btn btn-primary" value="yes">Money received</button></div></form>`);
  const f = $("#bd", m.body);
  f.onsubmit = async (e) => { e.preventDefault(); const ok = e.submitter && e.submitter.value === "yes"; try { await S.billDecide(p.id, ok, f.key && f.key.value); m.close(); toast(ok ? "Payment confirmed ✓" : "Marked as not received", ok ? "ok" : ""); rerender(); } catch (ex) { $(".err", f).textContent = ex.message; } };
}
const invoice = (p) => printDoc("Subscription invoice", `<h1>Invoice SM-${String(p.no).padStart(4, "0")}</h1><p>From ${esc(S.BILL.seller)} · ${esc(S.BILL.sellerPhone)}</p>
  <dl class="kv"><dt>Date</dt><dd>${fmtD(p.created_at)}</dd><dt>Status</dt><dd>${PST[p.status][0]}</dd><dt>Paid with</dt><dd>${esc(p.method)} · ${esc(p.trx)}</dd></dl>
  <table><thead><tr><th>Item</th><th>Months</th><th>Amount</th></tr></thead><tbody><tr><td>${esc(NAMES[p.item])}</td><td>${p.item === "premium" ? "One-time" : p.months}</td><td>${money(p.amount)}</td></tr></tbody></table><p class="big">${money(p.amount)}</p>`);

CRM.views.billing = (root) => {
  const b = S.bill(); if (!b) { root.innerHTML = '<div class="empty">Loading…</div>'; S.billing().then(rerender).catch((e) => (root.innerHTML = `<div class="empty">${esc(e.message)}</div>`)); return; }
  if (b.setup) { root.innerHTML = '<div class="integ-alert"><p><b>One-time setup needed:</b> run <code>database/update-v1.14-connect-billing-logins.sql</code> in Supabase → SQL Editor, then reload.</p></div>'; return; }
  if (b.no) { root.innerHTML = '<div class="empty">Billing is for the Admin and Accounts.</div>'; return; }
  const st = b.state, { k, left } = S.billState(), wait = b.payments.filter((p) => p.status === "pending"), price = (c) => b.items[c] || 0;
  const cur = k === "paused" ? "own" : st.plan;
  root.innerHTML = `<div class="ph"><div><span class="kicker">Your package</span><h1>Billing &amp; upgrade</h1><p>Your CRM is bought once. Monthly plans are optional and nothing is charged by itself.</p></div></div>${CRM.billBar()}
    <div class="card bill-now"><div><small>Package</small><b>${esc(st.package === "premium" ? "Premium" : "Business")}</b></div><div><small>Monthly plan</small><b>${st.plan === "own" ? "None" : esc(NAMES[st.plan])}</b></div>
      <div><small>${k === "paused" || k === "grace" ? "Ended on" : "Paid until"}</small><b>${st.plan === "own" ? "—" : fmtD(st.paid_until)}</b>${left != null && left > 0 ? `<small>${left} days left</small>` : ""}</div><div><small>Waiting for a check</small><b>${wait.length}</b></div></div>
    <div class="bill-plans">${PLANS.map(([c, n, d, f]) => `<div class="card bill-p ${cur === c ? "on" : ""}"><h3>${esc(n)}${cur === c ? pill("You have this", "green") : ""}</h3><p class="bill-pr">${c === "own" ? "৳0" : money(price(c))}<small>/month</small></p><p class="muted">${esc(d)}</p><ul>${f.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      ${c === "own" ? "" : `<button class="btn ${c === "inbox" ? "btn-primary" : "btn-line"}" data-act="buy" data-c="${c}">${cur === c ? "Add more months" : "Choose " + esc(n)}</button>`}</div>`).join("")}</div>
    ${st.package === "premium" ? "" : `<div class="card bill-up"><div><h3>Upgrade to Premium</h3><p class="muted">One time ${money(price("premium"))}. Domain and email setup, old student data moved from Excel, SMS and email codes switched on, training at your office, 30 days of help.</p></div><button class="btn btn-gold" data-act="buy" data-c="premium">Upgrade</button></div>`}
    <h2 style="margin-top:22px">Payments</h2>${table([{ label: "Invoice", get: (p) => `<b>SM-${String(p.no).padStart(4, "0")}</b><small>${fmtD(p.created_at)}</small>` }, { label: "For", get: (p) => `${esc(NAMES[p.item])}${p.item === "premium" ? "" : `<small>${p.months} month${p.months > 1 ? "s" : ""}</small>`}` }, { label: "Amount", get: (p) => money(p.amount) }, { label: "Paid with", get: (p) => `${esc(p.method)}<small class="mono">${esc(p.trx)}</small>` },
      { label: "Status", get: (p) => pill(...PST[p.status]) }, { label: "", cls: "right nowrap", get: (p) => `${p.status === "pending" ? `<button class="btn btn-line sm" data-act="dec" data-id="${esc(p.id)}">Seller: confirm</button> ` : ""}<button class="btn btn-line sm" data-act="inv" data-id="${esc(p.id)}">${ic("print")} Print</button>` }], b.payments, { stat: true, empty: "No payments yet" })}
    ${S.LIVE ? "" : `<div class="card" style="margin-top:16px"><h3>Demo: see what happens at the end of a plan</h3><div class="filters"><button class="btn btn-line sm" data-act="sim" data-d="18">18 days left</button><button class="btn btn-line sm" data-act="sim" data-d="3">3 days left</button><button class="btn btn-line sm" data-act="sim" data-d="-2">Ended 2 days ago</button><button class="btn btn-line sm" data-act="sim" data-d="-10">Paused</button></div></div>`}`;
  const find = (el) => b.payments.find((p) => p.id === el.dataset.id);
  on(root, { buy: (el) => pay(el.dataset.c, price(el.dataset.c)), dec: (el) => decide(find(el)), inv: (el) => invoice(find(el)), sim: async (el) => { await S.billDemo(+el.dataset.d); rerender(); } });
};

/* ---------- Who logged in ---------- */
const dev = (d) => { d = String(d || ""); if (!/Mozilla/.test(d)) return d.replace(/\/[\d.]+/, "") || "—"; return (/(iPhone|iPad|Android|Windows|Mac OS X|Linux)/.exec(d) || ["Device"])[0].replace("Mac OS X", "Mac") + " · " + ((/(Edg|Chrome|Firefox|Safari)/.exec(d) || ["Browser"])[0].replace("Edg", "Edge")); };
const ACT = { login: ["Logged in", "green"], logout: ["Logged out", ""], "other-device-logged-out": ["Moved to a new device", "amber"], "logged-out-by-admin": ["Logged out by the Admin", "red"], "devices-reset": ["Devices reset", "amber"] };
CRM.views.logins = (root) => {
  if (!S.can.logs()) { root.innerHTML = '<div class="empty">Only people with the Activity log permission can see this.</div>'; return; }
  root.innerHTML = '<div class="empty">Loading…</div>';
  S.seatsNow().then((now) => {
    const logs = S.rows("activity").filter((l) => ACT[l.action]).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))), who = (l) => (["logged-out-by-admin", "devices-reset"].includes(l.action) ? l.entity_id : l.created_by);
    const day = new Date(); day.setHours(0, 0, 0, 0); const week = Date.now() - 7 * 864e5, last = (u, a) => (logs.find((l) => l.action === a && l.created_by === u) || {}).created_at;
    const people = S.users().filter((u) => u.active).map((u) => { const seat = now.staff[u.id], out = last(u.id, "logout"), li = last(u.id, "login") || (seat && seat.at);
      return { ...u, seat, li, inNow: !!seat && !/by the Admin/.test(seat.label || "") && !(out && out > seat.at), n7: logs.filter((l) => l.action === "login" && l.created_by === u.id && new Date(l.created_at) > week).length }; }).sort((a, b) => b.inNow - a.inNow || String(b.li || "").localeCompare(String(a.li || "")));
    const stat = (n, t, c = "") => `<div class="stat ${c}"><b>${n}</b><span>${t}</span></div>`;
    root.innerHTML = `<div class="ph"><div><span class="kicker">Security</span><h1>Who logged in</h1><p>Who is using the CRM, on which device, and since when. Nobody can see passwords, not even the Admin.</p></div></div>
      ${now.setup ? '<div class="integ-alert"><p><b>One-time setup needed:</b> run <code>database/update-v1.14-connect-billing-logins.sql</code> in Supabase to see the current device.</p></div>' : ""}
      <div class="stats">${stat(people.filter((p) => p.inNow).length, "logged in now", "ok")}${stat(logs.filter((l) => l.action === "login" && new Date(l.created_at) >= day).length, "logins today")}${stat(people.filter((p) => !p.li || new Date(p.li) < week).length, "not seen for 7 days", "bad")}</div>
      ${table([{ label: "Employee", get: (u) => `<div class="cell-u">${av(u.name, "", u.photo)}<div><b>${esc(u.name)}</b><small>${esc(S.ROLES[u.role] || u.role)}</small></div></div>` }, { label: "Now", get: (u) => (u.inNow ? pill("Logged in", "green") : pill("Logged out", "")) }, { label: "Device", get: (u) => (u.seat && u.inNow ? esc(dev(u.seat.label)) : "—") }, { label: "Last login", cls: "nowrap", get: (u) => fmtDT(u.li) }, { label: "Last 7 days", get: (u) => u.n7 + (u.n7 === 1 ? " login" : " logins") },
        { label: "", cls: "right", get: (u) => (S.is("admin") && u.inNow && u.id !== S.me.id ? `<button class="btn btn-line sm" data-act="kick" data-id="${esc(u.id)}">Log out</button>` : u.id === S.me.id ? '<span class="muted mini">This is you</span>' : "") }], people, { stat: true })}
      <h2 style="margin-top:22px">Login history</h2><div class="filters"><select id="lgU" aria-label="Employee"><option value="">Everyone</option>${S.users().map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join("")}</select><input type="date" id="lgD" aria-label="Date"></div><div id="lgT"></div>
      ${now.students.length ? `<h2 style="margin-top:22px">Student portal</h2>${table([{ label: "Student", get: (s) => `<b>${esc(s.name)}</b><small>${esc(s.sid)}</small>` }, { label: "Device", get: (s) => esc(dev(s.label)) }, { label: "Last login", get: (s) => fmtDT(s.at) }], now.students, { stat: true })}` : ""}
      <p class="muted mini" style="margin-top:12px">“Logged in” means the person has not logged out. The history shows the latest records in the Activity log.${S.LIVE ? "" : " Rows marked “sample” are demo data."}</p>`;
    const draw = () => { const u = $("#lgU", root).value, d = $("#lgD", root).value; $("#lgT", root).innerHTML = table([{ label: "When", cls: "nowrap", get: (l) => fmtDT(l.created_at) }, { label: "Who", get: (l) => esc(S.uname(who(l))) }, { label: "What", get: (l) => pill(...ACT[l.action]) }, { label: "Device", get: (l) => (l.action === "login" ? esc(dev(l.detail)) : l.action === "other-device-logged-out" ? esc(l.detail) : l.action === "logged-out-by-admin" ? "by " + esc(S.uname(l.created_by)) : "") }],
      logs.filter((l) => (!u || who(l) === u) && (!d || new Date(l.created_at).toLocaleDateString("en-CA") === d)), { stat: true, max: 200, empty: "No logins found" }); };
    draw(); $("#lgU", root).onchange = draw; $("#lgD", root).onchange = draw;
    on(root, { kick: async (el) => { const n = S.uname(el.dataset.id); if (!(await CRM.ui.confirmBox(`Log ${n} out of their device now? They can log in again with their password. To stop that, disable the account in Team & Settings.`, "Log out"))) return; try { await S.seatKick(el.dataset.id); toast(`${n} was logged out`, "ok"); rerender(); } catch (ex) { toast(ex.message, "bad"); } } });
  }).catch((e) => (root.innerHTML = `<div class="empty">${esc(e.message)}</div>`));
};
})();
