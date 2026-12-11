/* =====================================================================
   ⭐ সহজ সেটিংস — নাম্বার, সোশ্যাল মিডিয়া, অফার (এই একটা ফাইলেই বদলান)
   =====================================================================
   নিয়ম:
   • শুধু " " এর ভেতরের লেখা বদলান।  " , [ ] { } মুছবেন না।
   • true = চালু / দেখাবে,  false = বন্ধ / দেখাবে না।
   • সেভ করুন (Cmd + S) → আপলোড ফোল্ডার বানিয়ে hosting-এ তুলুন।
   ===================================================================== */

const SITE = {

  /* ---------- ১) ফোন নাম্বার (ফুটার আর অফিস ভিজিট পেজে দেখায়) ---------- */
  phones: [
    { number: "+880 1700-000001", label: { bn: "অফিস", en: "Office" }, show: true },      // ডেমো নাম্বার
    { number: "+880 1700-000002", label: { bn: "হটলাইন", en: "Hotline" }, show: true },   // ডেমো নাম্বার
    { number: "+880 1XXX-XXXXXX", label: { bn: "কাউন্সেলিং (ডেমো)", en: "Counselling (demo)" }, show: false },   // ডেমো — আসল নাম্বার দিয়ে show: true করুন
    { number: "+880 1XXX-XXXXXX", label: { bn: "IELTS সেন্টার (ডেমো)", en: "IELTS centre (demo)" }, show: false },  // ডেমো
    { number: "+880 1XXX-XXXXXX", label: { bn: "অ্যাকাউন্টস (ডেমো)", en: "Accounts (demo)" }, show: false },         // ডেমো
  ],

  /* লাইভ চ্যাট আর বুকিংয়ের WhatsApp নাম্বার — শুধু সংখ্যা, দেশের কোড সহ (880…) */
  whatsapp: "8801700000000",   // ডেমো

  /* ---------- ২) সোশ্যাল মিডিয়া (ফুটারে আইকন) ---------- */
  /* link খালি ("") থাকলে বা show: false হলে ওই আইকন দেখাবে না */
  social: [
    { name: "Facebook",  icon: "facebook",  link: "https://www.facebook.com/",  show: true },   // ডেমো — আপনার পেজের লিংক দিন
    { name: "Instagram", icon: "instagram", link: "https://www.instagram.com/", show: true },   // ডেমো
    { name: "YouTube",   icon: "youtube",   link: "https://www.youtube.com/",   show: true },   // ডেমো
    { name: "TikTok",    icon: "tiktok",    link: "https://www.tiktok.com/",    show: true },   // ডেমো
    { name: "LinkedIn",  icon: "linkedin",  link: "https://www.linkedin.com/",  show: false },
    { name: "WhatsApp",  icon: "whatsapp",  link: "https://wa.me/8801700000000", show: true },   // ডেমো
  ],

  /* ---------- ৩) অফার / ক্যাম্পেইন (উপরে আর হোম পেজে, সময় গোনা সহ) ---------- */
  offer: {
    show: true,                          // true দিলে দেখাবে, false দিলে লুকাবে
    ends: "2027-12-31 23:59",            // শেষ হওয়ার তারিখ ও সময় (বছর-মাস-দিন ঘণ্টা:মিনিট)। সময় পার হলে নিজে থেকে লুকাবে
    title: { bn: "🎉 নতুন ইনটেক অফার", en: "🎉 New intake offer" },
    text:  { bn: "এই মাসে ফাইল ওপেন করলে ফ্রি এয়ারপোর্ট পিকআপ আর IELTS ক্লাসে বিশেষ ছাড়", en: "Open your file this month and get a free airport pickup plus a special IELTS class discount" },
    button: { bn: "অফারটা নিন", en: "Get the offer" },
    link: "visit.html",                  // বাটনে চাপলে কোথায় যাবে
    top: true,                           // সব পেজের একদম উপরে সরু বার
    home: true,                          // হোম পেজের বড় অংশে কার্ড
  },
};

/* ↓↓↓ নিচে কিছু বদলাতে হবে না ↓↓↓ */
if (typeof CONFIG !== "undefined") {
  const on = SITE.phones.filter((p) => p.show && p.number.replace(/\D/g, "").length >= 10);
  CONFIG.phoneDisplay = on.map((p) => p.number);
  CONFIG.phoneList = on;
  CONFIG.officeWhatsapp = on.map((p) => p.number.replace(/\D/g, ""));
  if (SITE.whatsapp) { CONFIG.chatWhatsapp = SITE.whatsapp.replace(/\D/g, ""); CONFIG.chatDisplay = "+" + CONFIG.chatWhatsapp.replace(/^(\d{3})(\d{4})(\d+)$/, "$1 $2-$3"); }
}
