/* ===== v1.7: Integrations — Website chat, WhatsApp, Facebook Messenger, Instagram এক Inbox-এ (Inbox = team.js-এর chat পাতা) ===== */
(() => {
const CRM = window.CRM, { S } = CRM;
const { esc, $, fmtDT, pill, toast, rerender, modal, confirmBox, on } = CRM.ui;
const C = window.CRM_CONFIG || {};

const SVG = {
  web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.8 2.6 14.2 0 17M12 3.5c-2.6 2.8-2.6 14.2 0 17"/>',
  whatsapp: '<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/><path d="M9.3 8.8c0 3 2.6 5.8 5.9 5.9l.9-1.3-1.9-.9-.9.7c-1-.5-1.8-1.3-2.3-2.3l.7-.9-.9-1.9z" fill="currentColor" stroke="none"/>',
  messenger: '<path d="M12 3.5c-4.8 0-8.5 3.5-8.5 8 0 2.5 1.2 4.7 3.1 6.2v3l2.9-1.6c.8.2 1.6.3 2.5.3 4.8 0 8.5-3.5 8.5-8s-3.7-7.9-8.5-7.9z"/><path d="M7.6 13.6l3-3.1 2.1 2 3.7-3.4-3 3.3-2.1-2z" fill="currentColor"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".9" fill="currentColor" stroke="none"/>',
};
/* ছোট গোল চিহ্ন: কোন চ্যানেল থেকে এসেছে */
CRM.chb = (ch, big) => { ch = SVG[ch] ? ch : "web"; return `<span class="chb chb-${ch}${big ? " big" : ""}" title="${esc(S.CHANNELS[ch])}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[ch]}</svg></span>`; };
/* সংযোগ ভেঙে গেলে (Meta token বাতিল/মেয়াদ শেষ) Inbox আর Integrations-এ লাল সতর্কতা */
CRM.integAlert = () => {
  const bad = Object.values(S.integ()).filter((x) => x && x.status === "error");
  if (!bad.length) return "";
  return `<div class="integ-alert">${bad.map((x) => `<p><b>${esc(S.CHANNELS[x.channel])} is disconnected</b> — new messages are not coming in. ${esc(x.error || "")} ${S.is("admin") ? '<a href="#/integrations">Reconnect now →</a>' : "Tell the Admin to reconnect it."}</p>`).join("")}</div>`;
};

const FIELDS = {
  whatsapp: { name: ["Business name or number", "e.g. NovaPath — 01849-710128"], id: ["Phone number ID", "from Meta → WhatsApp → API Setup"], token: "Permanent access token (System User)" },
  messenger: { name: ["Facebook Page name", "e.g. NovaPath Education"], id: ["Page ID", "Page → About → Page transparency"], token: "Page access token" },
  instagram: { name: ["Instagram username", "e.g. novapath.edu"], id: ["Facebook Page ID linked to Instagram", "the Page connected to this Instagram account"], token: "Page access token (with Instagram messaging)" },
};
const ABOUT = {
  web: "The chat bubble on your website. Already working — every visitor's message comes here.",
  whatsapp: "Messages to your WhatsApp Business number come here. Reply from the CRM; the student gets it on WhatsApp.",
  messenger: "Messages to your Facebook Page come here. Reply from the CRM; the student gets it on Messenger.",
  instagram: "Direct messages to your Instagram account come here. Reply from the CRM; the student gets it on Instagram.",
};

function connect(ch, cur) {
  const f = FIELDS[ch];
  const m = modal(`Connect ${S.CHANNELS[ch]}`, `<form id="icf"><p class="muted">${S.LIVE ? "Paste the details from your Meta (Facebook) developer app. The token is saved only in the database — nobody can see it in the CRM afterwards." : "<b>Demo:</b> type anything — no real account is needed. In the real CRM you paste the details from Meta here."}</p>
    <div class="fgrid"><label class="fld full"><span>${esc(f.name[0])}</span><input name="account_name" required maxlength="80" placeholder="${esc(f.name[1])}" value="${esc((cur && cur.account_name) || "")}"></label>
    <label class="fld full"><span>${esc(f.id[0])}</span><input name="account_id" required maxlength="40" placeholder="${esc(f.id[1])}" value="${esc((cur && cur.account_id) || "")}"></label>
    ${S.LIVE ? `<label class="fld full"><span>${esc(f.token)}</span><input name="token" required type="password" autocomplete="off" placeholder="EAAG…"></label>` : ""}</div>
    <p class="err"></p><div class="modal-f"><button type="button" class="btn btn-line" data-x>Cancel</button><button class="btn btn-primary">Connect</button></div></form>`);
  $("[data-x]", m.body).onclick = () => m.close();
  $("#icf", m.body).onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector("button.btn-primary"); b.disabled = true; const d = Object.fromEntries(new FormData(e.target));
    try { await S.integrationSave(ch, d); m.close(); toast(`${S.CHANNELS[ch]} connected ✓`, "ok"); rerender(); } catch (ex) { $(".err", m.body).textContent = ex.message; b.disabled = false; } };
}

CRM.views.integrations = (root) => {
  if (!S.is("admin", "manager", "operation")) { root.innerHTML = '<div class="empty">Integrations are for the Admin and managers.</div>'; return; }
  const I = S.integ(), admin = S.is("admin"), hook = (C.supabaseUrl || "https://YOUR-PROJECT.supabase.co") + "/functions/v1/meta-inbox";
  if (!S.integ().web) S.integrations().then(rerender).catch(() => {});
  const card = (ch) => {
    const x = I[ch] || {}, st = ch === "web" || x.status === "connected" ? "on" : x.status === "error" ? "bad" : "off";
    return `<div class="card integ ${st}">
      <div class="integ-h">${CRM.chb(ch, true)}<div><h3>${esc(S.CHANNELS[ch])}</h3>${st === "on" ? pill("Connected", "green") : st === "bad" ? pill("Needs reconnect", "red") : pill("Not connected", "")}</div></div>
      <p class="muted">${esc(ABOUT[ch])}</p>
      ${x.account_name && ch !== "web" ? `<p class="mini"><b>${esc(x.account_name)}</b>${x.connected_at ? ` · since ${fmtDT(x.connected_at)}` : ""}</p>` : ""}
      ${st === "bad" && x.error ? `<p class="mini err">${esc(x.error)}</p>` : ""}
      <div class="integ-f">${ch === "web" ? `<a class="btn btn-line sm" href="#/chat">Open Inbox</a>`
        : `${admin ? (st === "on" ? `<button class="btn btn-line sm" data-act="off" data-ch="${ch}">Disconnect</button>` : `<button class="btn btn-primary sm" data-act="con" data-ch="${ch}">${st === "bad" ? "Reconnect" : "Connect"}</button>`) : ""}
           ${!S.LIVE && st === "on" ? `<button class="btn btn-line sm" data-act="test" data-ch="${ch}">Send a test message</button>` : ""}`}</div></div>`;
  };
  root.innerHTML = `<div class="ph"><div><span class="kicker">Connect your channels</span><h1>Integrations</h1>
      <p>Connect WhatsApp, Facebook Messenger and Instagram. Every message comes into one <a href="#/chat">Inbox</a> with the website chat, and a new person becomes a lead in Students &amp; Leads by itself — shared in turn among the counsellors.</p></div></div>
    ${S.integ()._setup ? '<div class="integ-alert"><p><b>One-time setup needed:</b> run <code>database/update-v1.7-social-inbox.sql</code> in Supabase → SQL Editor, then reload.</p></div>' : CRM.integAlert()}
    <div class="integ-grid">${["whatsapp", "messenger", "instagram", "web"].map(card).join("")}</div>
    ${!S.LIVE ? '<p class="muted mini" style="margin-top:14px">Demo mode: press <b>Connect</b>, then <b>Send a test message</b> — a new lead appears in the Inbox and in Students &amp; Leads.</p>' : ""}
    <details class="card guide" style="margin-top:16px"><summary><b>How to connect (one time, by the developer)</b></summary><ol class="mini">
      <li>Meta for Developers → create an app (type <b>Business</b>) and add the products <b>WhatsApp</b> and <b>Messenger</b> (Instagram comes with Messenger).</li>
      <li>Deploy the Edge Function in <code>extras/meta-inbox</code> to Supabase (steps in its README).</li>
      <li>In the Meta app → Webhooks, use the callback URL <code>${esc(hook)}</code> and the verify token you saved in Supabase.</li>
      <li>Subscribe to <b>messages</b> (WhatsApp) and <b>messages</b> for your Page and Instagram.</li>
      <li>Come back here, press <b>Connect</b> and paste the ID and the access token.</li>
      <li>Before other people's messages arrive, Meta must approve the app (App Review) and your business must be verified.</li></ol></details>`;
  on(root, {
    con: (el) => connect(el.dataset.ch, I[el.dataset.ch]),
    off: async (el) => { if (!(await confirmBox(`Disconnect ${S.CHANNELS[el.dataset.ch]}? New messages will stop coming into the Inbox. Old chats stay.`, "Disconnect"))) return; try { await S.integrationOff(el.dataset.ch); toast("Disconnected", "ok"); rerender(); } catch (ex) { toast(ex.message, "bad"); } },
    test: async (el) => { try { const c = await S.socialDemo(el.dataset.ch); toast(`New ${S.CHANNELS[el.dataset.ch]} message from ${c.name} ✓`, "ok"); location.hash = "#/chat/" + c.id; } catch (ex) { toast(ex.message, "bad"); } },
  });
};
})();
