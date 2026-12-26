/* =========================================================
   NovaPath CRM — সংযোগ সেটিং
   নিচের দুটো ঘর খালি থাকলে CRM "DEMO MODE"-এ চলে (ডেটা শুধু এই ব্রাউজারে থাকে)।
   আসল অফিসে ব্যবহারের জন্য Supabase project খুলে URL আর anon key বসান।
   বিস্তারিত: SETUP-GUIDE.md
   (anon key গোপন না — সুরক্ষা আসে database/schema.sql-এর Row Level Security থেকে)
   ========================================================= */
window.CRM_CONFIG = {
  supabaseUrl: "",      // খালি = DEMO MODE। LIVE করতে যেমন "https://abcdxyz.supabase.co"
  supabaseKey: "",      // Project Settings → API → "anon public" key
  loginDomain: "staff.example.com",   // Login ID-র পেছনে ভেতরে ভেতরে এটা বসে (যেমন rakib → rakib@staff.example.com)। চালুর পর বদলাবেন না
  defaultPassword: "12345678",       // নতুন কর্মীর প্রথম পাসওয়ার্ড। প্রথম login-এ CRM নিজের পাসওয়ার্ড বসাতে বাধ্য করে। খালি ("") রাখলে প্রত্যেকের আলাদা random পাসওয়ার্ড হয়
  storeKey: "npdemo1:",              // DEMO ডেটার নাম (ব্রাউজারে) — বদলানোর দরকার নেই
  singleDevice: true,                // v1.6: এক অ্যাকাউন্ট — এক ডিভাইস। নতুন ডিভাইসে লগইন করলে আগেরটা নিজে লগআউট হয় (কর্মী + স্টুডেন্ট)। false = বন্ধ
  maxUploadMB: 180,                  // একটা ফাইলের সর্বোচ্চ সাইজ (MB)। Supabase Free plan-এ ৫০ MB-এর বেশি চলে না — Pro plan-এ Storage settings থেকে বাড়াতে হয়
  // ওয়েবসাইট আর CRM আলাদা ঠিকানায় থাকলে দুটো ঠিকানা এখানে বসান (শেষে / ছাড়া)। খালি থাকলে একই ফোল্ডার ধরে নেয়
  websiteUrl: "",                    // যেমন "https://www.your-agency.com"
  crmUrl: "",                        // যেমন "https://crm.your-agency.com"
  orgName: "NovaPath Education",
  orgAddress: "Gulshan, Dhaka",
  invoiceAddress: "Level 5, Demo Tower, Gulshan Avenue, Dhaka-1212, Bangladesh",   // invoice-এর নিচের ঠিকানা
  /* v1.4: "Continue with Meta" — তিনটা নম্বরই গোপন না (App Secret এখানে কখনো বসাবেন না, সেটা থাকে Supabase secrets-এ)। বিস্তারিত: extras/meta-inbox/README.md */
  metaAppId: "",                     // আপনার নিজের Meta App-এর App ID
  metaWaConfigId: "",                // WhatsApp Embedded Signup-এর Configuration ID
  metaPageConfigId: "",              // Messenger + Instagram-এর Configuration ID
  metaGraph: "v27.0",
  /* v1.4: Billing পাতা। পাতাটা না চাইলে billing: null দিন। LIVE-এ আসল দাম database (billing_items) থেকে আসে, দুই জায়গায় একই রাখবেন */
  billing: {
    seller: "sayeedi.me", sellerPhone: "01849-710128", graceDays: 7,
    pay: { bKash: "", Nagad: "", Bank: "" },   // যে নাম্বার/অ্যাকাউন্টে টাকা নেবেন। খালি থাকলে "বিক্রেতাকে জিজ্ঞেস করুন" দেখায়
    prices: { care: 500, inbox: 1499, premium: 5500 },
  },
};
