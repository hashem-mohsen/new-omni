// =============================================================
// Landing page content (Figma "OMNI — 3"). English only for now (L04).
// Links / buttons go nowhere until auth exists (L06).
// Pricing is static (L13) but shaped like the API plans
// (title, description, features) so it can be swapped for a
// public plans endpoint later.
// =============================================================
import facebook from "@/assets/icons/social/facebook.png";
import whatsapp from "@/assets/icons/social/whatsapp.png";
import instagram from "@/assets/icons/social/instagram.png";
import tiktok from "@/assets/icons/social/tiktok.png";
import pinterest from "@/assets/icons/social/pinterest.png";
import x from "@/assets/icons/social/x.png";
import brandRoyal from "@/assets/icons/brands/brand-royal.png";

// Navbar → section on this page (id = `landing-section-<target>`)
export const NAV_LINKS = [
  { label: "Product", target: "product" }, // 03 Unified inbox
  { label: "Features", target: "features" }, // 04 Moderators & teams
  { label: "Channels", target: "channels" }, // Campaigns across platforms
  { label: "Pricing", target: "pricing" }, // 07 Pricing
];

// Hero orbit – `x` / `y` = icon centre in the 1440 × 684 hero (Figma),
// `w` / `h` = exported icon size
export const ORBIT_ICONS = [
  { id: "facebook", src: facebook, x: 362, y: 204, w: 100, h: 85 },
  { id: "whatsapp", src: whatsapp, x: 1071, y: 210, w: 100, h: 85 },
  { id: "instagram", src: instagram, x: 99, y: 412, w: 100, h: 94 },
  { id: "tiktok", src: tiktok, x: 1332, y: 414, w: 100, h: 85 },
  { id: "pinterest", src: pinterest, x: 366, y: 615, w: 100, h: 94 },
  { id: "x", src: x, x: 1069, y: 619, w: 100, h: 94 },
];

// "Trusted by" strip – icon names in src/assets/icons.
// The 8th logo in Figma (small crest) has no asset yet.
export const TRUSTED_LOGOS = [
  { id: "brand-suzuki", label: "Suzuki", size: 34 },
  { id: "brand-toyota", label: "Toyota" },
  { id: "brand-fila", label: "FILA" },
  { id: "brand-gpay", label: "Google Pay" },
  { id: "brand-visa", label: "Visa" },
  { id: "brand-honda", label: "Honda" },
  { id: "brand-lenovo", label: "Lenovo" },
  // Raster logo (Figma exported it as an image mask) – drawn as a CSS mask
  // so it takes the same color as the vector logos
  { id: "brand-royal", label: "Royal Enfield", mask: brandRoyal, width: 48, height: 36 },
];

// ---------- 03 Unified inbox (mock) ----------
export const INBOX_FILTERS = ["All", "Unassigned", "VIP"];

export const INBOX_CHATS = [
  {
    id: 1,
    initials: "LO",
    tone: "navy",
    name: "Lena Ortiz",
    time: "2m",
    preview: "Can we keep our existing number?",
    channel: "WA",
    owner: "Amina K.",
    active: true,
  },
  {
    id: 2,
    initials: "MC",
    tone: "soft",
    name: "Miles Chen",
    time: "6m",
    preview: "Who owns this reply?",
    channel: "IG",
    unassigned: true,
  },
  {
    id: 3,
    initials: "AH",
    tone: "soft",
    name: "Amira Hassan",
    time: "14m",
    preview: "Thanks for the update.",
    channel: "MS",
    owner: "Yousef K.",
  },
  {
    id: 4,
    initials: "NW",
    tone: "soft",
    name: "Noah Williams",
    time: "32m",
    preview: "Please send over the details.",
    channel: "EM",
    owner: "Daniel B.",
  },
];

export const INBOX_FEATURES = [
  "All connected accounts in one list",
  "Full customer history beside each chat",
  "Filter by channel, owner or VIP",
];

// ---------- 04 Moderators & teams ----------
export const TEAM_POINTS = [
  {
    title: "Assign any chat",
    text: "Send a conversation to a specific moderator.",
  },
  {
    title: "Balance workload",
    text: "Share new chats across available moderators.",
  },
  {
    title: "Monitor everything",
    text: "Follow every conversation and who owns it.",
  },
];

export const MODERATOR_TABS = ["All 248", "Online 184", "At capacity 12"];

export const MODERATORS = [
  {
    initials: "AK",
    tone: "gold",
    name: "Amina Khalil",
    role: "Senior moderator",
    channels: ["WA", "IG"],
    chats: 18,
    load: 75,
    status: "online",
  },
  {
    initials: "YK",
    tone: "soft",
    name: "Yousef Karim",
    role: "Moderator",
    channels: ["WA", "MS"],
    chats: 14,
    load: 58,
    status: "online",
  },
  {
    initials: "DB",
    tone: "soft",
    name: "Daniel Brooks",
    role: "Moderator",
    channels: ["EM"],
    chats: 9,
    load: 38,
    status: "away",
  },
  {
    initials: "MC",
    tone: "soft",
    name: "Maya Chen",
    role: "Moderator",
    channels: ["IG"],
    chats: 12,
    load: 100,
    status: "capacity",
  },
];

export const STATUS_LABELS = {
  online: "Online",
  away: "Away",
  capacity: "At capacity",
};

export const LIVE_ACTIVITY = [
  {
    initials: "LO",
    text: "Lena Ortiz → Amina Khalil",
    tag: "VIP routing",
    time: "2m",
  },
  {
    initials: "OF",
    text: "Omar Farouk → Yousef Karim",
    tag: "Auto-assigned",
    time: "9m",
  },
];

// ---------- Campaigns ----------
export const MARQUEE = [
  "WHATSAPP",
  "INSTAGRAM",
  "MESSENGER",
  "TELEGRAM",
  "TIKTOK",
];

export const CAMPAIGN_STEPS = [
  { number: "01", text: "Create the campaign" },
  { number: "02", text: "Select platforms" },
  { number: "03", text: "Assign moderators per platform", highlight: true },
  { number: "04", text: "Schedule and track results" },
];

export const WIZARD_STEPS = [
  { label: "Details", done: true },
  { label: "Platforms", done: true },
  { label: "Moderators", active: true },
  { label: "Schedule" },
];

export const CAMPAIGN_PLATFORMS = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    moderators: [
      { initials: "AK", name: "Amina K.", tone: "gold" },
      { initials: "YK", name: "Yousef K." },
    ],
  },
  {
    id: "instagram",
    name: "Instagram",
    moderators: [{ initials: "MC", name: "Maya C." }],
  },
  {
    id: "messenger",
    name: "Messenger",
    moderators: [{ initials: "YK", name: "Yousef K." }],
  },
];

export const CAMPAIGN_STATS = [
  { value: "284.6K", label: "Delivered" },
  { value: "42.8K", label: "Conversations" },
  { value: "1,284", label: "New customers" },
];

// ---------- 06 Built for trust ----------
export const PILLARS = [
  {
    number: "01",
    title: "Total control",
    text: "See every channel, chat and moderator in one place.",
  },
  {
    number: "02",
    title: "Consistent service",
    text: "Every customer reaches the right person — every time.",
    highlight: true,
  },
  {
    number: "03",
    title: "Measurable growth",
    text: "Know which teams and campaigns drive results.",
  },
];

// ---------- 07 Pricing (static – L13) ----------
export const PLANS = [
  {
    id: "essentials",
    title: "Essentials",
    price: "Custom",
    priceNote: "Talk to our team for pricing",
    description: "For focused teams centralizing customer conversations.",
    cta: "Talk to sales",
    featuresTitle: "What’s included",
    features: [
      "Unified team inbox",
      "Core team management",
      "Essential reporting",
    ],
  },
  {
    id: "growth",
    title: "Growth",
    badge: "Most popular",
    price: "Custom",
    priceNote: "Talk to our team for pricing",
    description: "For growing teams ready to automate and optimize.",
    cta: "Book a demo",
    featuresTitle: "Everything in Essentials, plus",
    features: [
      "Workflow automation",
      "Campaign management",
      "Advanced reporting",
    ],
  },
  {
    id: "enterprise",
    title: "Enterprise",
    price: "Custom",
    priceNote: "Talk to our team for pricing",
    description: "For complex organizations and large moderation teams.",
    cta: "Talk to sales",
    featuresTitle: "Everything in Growth, plus",
    features: [
      "VIP customer routing",
      "Advanced team controls",
      "Tailored onboarding",
    ],
  },
];

// ---------- 09 Footer ----------
export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      "Unified inbox",
      "Moderators",
      "Campaigns",
      "Automation",
      "Analytics",
    ],
  },
  { title: "Company", links: ["Pricing", "Resources", "Contact"] },
  { title: "Get started", links: ["Book a demo", "Talk to sales"] },
];
