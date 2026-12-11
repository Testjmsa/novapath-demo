/* =====================================================================
   আমাদের লিডারশিপ — About Us পেজের টিম (এই ফাইলটা শুধু এখানেই বদলান)
   =====================================================================

   কীভাবে বদলাবেন:
   • name   = নাম (ইংরেজিতে লিখলেই হবে, দুই ভাষাতেই একই দেখাবে)
   • role   = পদ। bn = বাংলা, en = English
   • photo  = ছবির ঠিকানা। ছবিটা images/team/ ফোল্ডারে রাখুন,
              তারপর এখানে "images/team/ফাইলের-নাম.jpg" লিখুন।
              ছবি না থাকলে "" রাখুন — নামের প্রথম অক্ষর দেখাবে।
              ছবি খাড়া (portrait) হলে সবচেয়ে ভালো দেখায়, যেমন 800×1000।
   • bio    = ছোট পরিচিতি (ঐচ্ছিক)। না চাইলে "" রাখুন।
   • show   = false দিলে ওই ব্যক্তি ওয়েবসাইটে দেখাবে না (মুছতে হবে না)।

   প্রথম জন বড় কার্ডে উপরে দেখায়, বাকিরা নিচে সারিতে।
   নতুন কাউকে যোগ করতে একটা { ... }, ব্লক কপি করে নিচে পেস্ট করুন।
   ⚠️ প্রতিটা লেখা " " এর ভেতরে থাকবে, আর প্রতিটা } এর পরে কমা (,) থাকবে।
   ===================================================================== */

const LEADERS_TITLE = { bn: "আমাদের লিডারশিপ", en: "Our leadership" };
const LEADERS_SUB = { bn: "যাঁরা আপনার মালয়েশিয়া যাত্রার প্রতিটা ধাপে পাশে থাকেন", en: "The people who stand with you at every step of your Malaysia journey" };

const TEAM = [
  {
    name: "Ayesha Rahman"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "সিইও ও প্রতিষ্ঠাতা", en: "CEO & Founder" },
    photo: "images/team/demo-1.svg",
    bio: { bn: "", en: "" },
    show: true,
  },
  {
    name: "Kamrul Hasan"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "ম্যানেজিং ডিরেক্টর", en: "Managing Director" },
    photo: "images/team/demo-2.svg",
    bio: { bn: "", en: "" },
    show: true,
  },
  {
    name: "Rahim Uddin"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "হেড অফ অপারেশনস", en: "Head of Operations" },
    photo: "images/team/demo-3.svg",
    bio: { bn: "ইউনিভার্সিটি বাছাই থেকে ভিসা পর্যন্ত পুরো অফিসের কাজ দেখেন।", en: "Oversees the whole process, from choosing a university to the visa." },
    show: true,
  },
  {
    name: "Nusrat Jahan"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "সিনিয়র কাউন্সেলর", en: "Senior Counsellor" },
    photo: "images/team/demo-4.svg",
    bio: { bn: "৫০০+ শিক্ষার্থীকে মালয়েশিয়ায় পড়ার পথ দেখিয়েছেন।", en: "Has guided 500+ students to study in Malaysia." },
    show: true,
  },
  {
    name: "Tanvir Ahmed"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "সিনিয়র কাউন্সেলর", en: "Senior Counsellor" },
    photo: "images/team/demo-5.svg",
    bio: { bn: "Bachelor's ও Master's প্রোগ্রাম বাছাইয়ে বিশেষজ্ঞ।", en: "Specialist in choosing Bachelor's and Master's programmes." },
    show: true,
  },
  {
    name: "Farhana Akter"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "অ্যাডমিশন ম্যানেজার", en: "Admissions Manager" },
    photo: "images/team/demo-6.svg",
    bio: { bn: "অফার লেটার আর ইউনিভার্সিটির সাথে যোগাযোগ দেখেন।", en: "Handles offer letters and contact with universities." },
    show: true,
  },
  {
    name: "Sajid Hasan"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "ভিসা ও ডকুমেন্টেশন ম্যানেজার", en: "Visa & Documentation Manager" },
    photo: "images/team/demo-7.svg",
    bio: { bn: "EMGS, ভিসা আর সব ডকুমেন্ট ঠিকঠাক রাখেন।", en: "Keeps EMGS, visa and every document in order." },
    show: true,
  },
  {
    name: "Mehedi Hasan"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "মালয়েশিয়া স্টুডেন্ট সাপোর্ট", en: "Malaysia Student Support" },
    photo: "images/team/demo-8.svg",
    bio: { bn: "মালয়েশিয়ায় পৌঁছানোর পর এয়ারপোর্ট পিকআপ আর বাসা খোঁজায় সাহায্য করেন।", en: "Helps with airport pickup and housing after arrival in Malaysia." },
    show: true,
  },
  {
    name: "Sumaiya Islam"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "মার্কেটিং ম্যানেজার", en: "Marketing Manager" },
    photo: "images/team/demo-9.svg",
    bio: { bn: "সোশ্যাল মিডিয়া আর সেমিনারের দায়িত্বে।", en: "In charge of social media and seminars." },
    show: true,
  },
  {
    name: "Arif Hossain"   /* ডেমো নাম — আসল নাম দিন */,
    role: { bn: "অ্যাকাউন্টস ও ফাইন্যান্স", en: "Accounts & Finance" },
    photo: "images/team/demo-10.svg",
    bio: { bn: "ফি, পেমেন্ট আর রসিদের হিসাব রাখেন।", en: "Manages fees, payments and receipts." },
    show: true,
  },
];
