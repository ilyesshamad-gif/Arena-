import React, { useEffect, useMemo, useRef, useState } from "react";
import nightImg from "container:///mnt/data/src/assets/a35367a7f765089d-image_20261213_170002_1.webp";
import indoorImg from "container:///mnt/data/src/assets/4ea51dbf9bce0caf-image_20261213_170011.webp";

type Stadium = {
  id: string;
  name: string;
  gov: string;
  deleg: string;
  price: number;
  format: string;
  rating: number;
  image: string;
  desc: string;
  features: string[];
  address: string;
  phone?: string;
  local?: boolean;
  minPlayers: number;
  maxPlayers: number;
};
type Booking = { id: string; value: any };

const GOVS: Record<string, string[]> = {
  "تونس": ["باب البحر", "باب سويقة", "العمران", "العمران الأعلى", "الكبارية", "الكرم", "المنزه", "الوردية", "الزهور", "الحرايرية", "جبل الجلود", "حلق الوادي", "المرسى", "باردو", "المدينة", "سيدي البشير", "سيدي حسين", "السيجومي", "التحرير"],
  "أريانة": ["أريانة المدينة", "التضامن", "قلعة الأندلس", "المنيهلة", "رواد", "سيدي ثابت", "سكرة"],
  "بن عروس": ["بن عروس", "بومهل البساتين", "المروج", "الزهراء", "فوشانة", "حمام الشط", "حمام الأنف", "الخليدية", "المحمدية", "المدينة الجديدة", "مقرين", "رادس"],
  "منوبة": ["برج العامري", "دوار هيشر", "البطان", "الجديدة", "منوبة", "المرناقية", "وادي الليل", "طبربة"],
  "نابل": ["بني خلاد", "بني خيار", "بوعرقوب", "دار شعبان الفهري", "الهوارية", "الميدة", "قرمبالية", "حمام الغزاز", "الحمامات", "قليبية", "قربة", "منزل بوزلفة", "منزل تميم", "نابل", "سليمان", "تاكلسة"],
  "زغوان": ["بئر مشارقة", "الفحص", "الناظور", "صواف", "زغوان", "الزريبة"],
  "بنزرت": ["بنزرت الشمالية", "بنزرت الجنوبية", "غار الملح", "جومين", "ماطر", "منزل بورقيبة", "منزل جميل", "رأس الجبل", "سجنان", "تينجة", "أوتيك", "جرزونة"],
  "باجة": ["عمدون", "باجة الشمالية", "باجة الجنوبية", "قبلاط", "مجاز الباب", "نفزة", "تبرسق", "تستور", "تيبار"],
  "جندوبة": ["عين دراهم", "بلطة بوعوان", "بوسالم", "فرنانة", "غار الدماء", "جندوبة", "جندوبة الشمالية", "وادي مليز", "طبرقة"],
  "الكاف": ["الدهماني", "القصور", "الجريصة", "قلعة سنان", "الكاف الشرقية", "الكاف الغربية", "القلعة الخصبة", "نبر", "ساقية سيدي يوسف", "السرس", "تاجروين"],
  "سليانة": ["برقو", "بوعرادة", "العروسة", "الكريب", "قعفور", "الكسرة", "مكثر", "الروحية", "سليانة الشمالية", "سليانة الجنوبية", "سيدي بورويس"],
  "سوسة": ["أكودة", "بوفيشة", "النفيضة", "حمام سوسة", "هرقلة", "القلعة الكبرى", "القلعة الصغرى", "كندار", "مساكن", "سيدي بوعلي", "سيدي الهاني", "سوسة جوهرة", "سوسة المدينة", "سوسة الرياض", "سوسة سيدي عبد الحميد"],
  "المنستير": ["البقالطة", "بنبلة", "بني حسان", "جمال", "قصر هلال", "قصيبة المديوني", "المكنين", "المنستير", "الوردانين", "الساحلين", "صيادة لمطة بوحجر", "طبلبة", "زرمدين"],
  "المهدية": ["بومرداس", "الشابة", "شربان", "الجم", "السواسي", "هبيرة", "قصور الساف", "المهدية", "ملولش", "أولاد الشامخ", "سيدي علوان"],
  "صفاقس": ["عقارب", "بئر علي بن خليفة", "العامرة", "الحنشة", "الغريبة", "جبنيانة", "قرقنة", "المحرس", "منزل شاكر", "ساقية الدائر", "ساقية الزيت", "صفاقس الشرقية", "صفاقس الغربية", "صفاقس الجنوبية", "الصخيرة", "طينة"],
  "القيروان": ["بوحجلة", "الشبيكة", "العلاء", "حاجب العيون", "حفوز", "القيروان الشمالية", "القيروان الجنوبية", "نصر الله", "الوسلاتية", "السبيخة", "الشراردة"],
  "القصرين": ["العيون", "الزهور", "فوسانة", "حاسي الفريد", "جدليان", "القصرين الشمالية", "القصرين الجنوبية", "ماجل بلعباس", "سبيطلة", "سبيبة", "تالة", "حيدرة"],
  "سيدي بوزيد": ["بئر الحفي", "جلمة", "منزل بوزيان", "المكناسي", "أولاد حفوز", "الرقاب", "سيدي علي بن عون", "سيدي بوزيد الشرقية", "سيدي بوزيد الغربية", "سوق الجديد", "سبلة أولاد عسكر", "المزونة"],
  "قابس": ["قابس المدينة", "قابس الغربية", "قابس الجنوبية", "غنوش", "الحامة", "مطماطة", "مارث", "منزل الحبيب", "المطوية", "مطماطة الجديدة"],
  "مدنين": ["بن قردان", "بني خداش", "جربة أجيم", "جربة حومة السوق", "جربة ميدون", "مدنين الشمالية", "مدنين الجنوبية", "سيدي مخلوف", "جرجيس"],
  "تطاوين": ["بئر الأحمر", "ذهيبة", "غمراسن", "رمادة", "الصمار", "تطاوين الشمالية", "تطاوين الجنوبية"],
  "قفصة": ["بلخير", "القطار", "القصر", "قفصة الشمالية", "قفصة الجنوبية", "المظيلة", "المتلوي", "أم العرائس", "الرديف", "السند", "سيدي عيش"],
  "توزر": ["دقاش", "حزوة", "نفطة", "تمغزة", "توزر"],
  "قبلي": ["دوز الشمالية", "دوز الجنوبية", "الفوار", "قبلي الشمالية", "قبلي الجنوبية", "سوق الأحد"],
};
const STADIUMS: Stadium[] = [
  { id: "nour", name: "ملعب النور", gov: "نابل", deleg: "الحمامات", price: 90, format: "5vs5", rating: 4.8, image: nightImg, desc: "ملعب عشّاق الليل: عشب اصطناعي جديد، إضاءة قوية تغطي كل الملعب، وجوّ حماسي يخلي الماتش يتحسّ كأنّو نهائي.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "طريق الشاطئ، قريب من الكورنيش", minPlayers: 6, maxPlayers: 14 },
  { id: "hay", name: "ملعب الحي", gov: "نابل", deleg: "سليمان", price: 60, format: "6vs6", rating: 4.6, image: nightImg, desc: "ملعب الحومة متاع الصحاب: كبير، مريح، والسوم في المتناول. بلاصتك وين تتلمّ مع صحابك وتعمل ماتش على راحتك.", features: ["إضاءة ليلية", "فيستيار", "باركينغ"], address: "وسط سليمان، بحذا السوق الأسبوعي", minPlayers: 8, maxPlayers: 16 },
  { id: "salle", name: "ملعب القاعة المغطاة", gov: "سوسة", deleg: "سوسة المدينة", price: 120, format: "5vs5", rating: 4.9, image: indoorImg, desc: "تلعب مرتاح مهما كان الطقس: قاعة مغطاة مكيّفة، أرضية ممتازة، وإحساس ملاعب الكبار. مناسب للماتشوات الرسمية والتدريب.", features: ["قاعة مغطاة", "فيستيار", "قهوة", "باركينغ"], address: "حي الرياض، سوسة المدينة", minPlayers: 6, maxPlayers: 14 },
  { id: "abtal", name: "ملعب الأبطال", gov: "تونس", deleg: "باب البحر", price: 100, format: "5vs5", rating: 4.7, image: nightImg, desc: "في قلب العاصمة، ملعب نظيف ومنظم، تحسّ روحك بطل من أول دقيقة. مناسب للفرق اللي تحب تلعب على مستوى عالي.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "شارع الحبيب بورقيبة، باب البحر", minPlayers: 6, maxPlayers: 14 },
  { id: "regueb", name: "ملعب الرقاب", gov: "سيدي بوزيد", deleg: "الرقاب", price: 50, format: "6vs6", rating: 4.5, image: nightImg, desc: "أرخص سوم وأحلى جوّ: ملعب واسع، أرضية باهية، وبلاصة تتلمّ فيها الحومة الكل. الماتش يبدأ هنا والضحك ما يوفاش.", features: ["إضاءة ليلية", "فيستيار", "باركينغ"], address: "مدخل الرقاب، بحذا الملعب البلدي", minPlayers: 8, maxPlayers: 16 },
  { id: "gremda", name: "ملعب قرمدة", gov: "صفاقس", deleg: "صفاقس الجنوبية", price: 70, format: "5vs5", rating: 4.6, image: indoorImg, desc: "ملعب عصري في قرمدة: عشب جديد، تنظيم ساهل، وبلاصة مريحة للعايلة والصحاب. اختار وقتك وجيب كان الكرة.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "طريق قرمدة، صفاقس", minPlayers: 6, maxPlayers: 14 },
  { id: "kram", name: "ملعب الكرم", gov: "تونس", deleg: "الكرم", price: 85, format: "5vs5", rating: 4.7, image: nightImg, desc: "ملعب الكرم بحذا البحر: عشب باهي، إضاءة قوية، وجوّ عائلي. بلاصة ممتازة لماتش بعد الخدمة ولا في الويكاند.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "الكرم، قريب من البحر", minPlayers: 6, maxPlayers: 14 },
  { id: "raoued", name: "ملعب رواد", gov: "أريانة", deleg: "رواد", price: 70, format: "6vs6", rating: 4.5, image: nightImg, desc: "ملعب واسع في رواد، مناسب للفرق الكبيرة. سوم في المتناول وتنظيم ساهل، وجيب صحابك وكمّل الماتش بقهوة.", features: ["إضاءة ليلية", "فيستيار", "باركينغ"], address: "رواد، أريانة", minPlayers: 8, maxPlayers: 16 },
  { id: "moknine", name: "ملعب المكنين", gov: "المنستير", deleg: "المكنين", price: 60, format: "5vs5", rating: 4.6, image: indoorImg, desc: "ملعب المكنين في قلب الساحل: أرضية ممتازة، جوّ حماسي، وبلاصة تتلمّ فيها الحومة الكل. مناسب للتدريب والماتشوات.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "المكنين، المنستير", minPlayers: 6, maxPlayers: 14 },
  { id: "hamma", name: "ملعب الحامة", gov: "قابس", deleg: "الحامة", price: 55, format: "6vs6", rating: 4.5, image: nightImg, desc: "ملعب الحامة متاع الجنوب: واسع، مريح، وسومو في المتناول. بلاصتك وين تلعب مرتاح مع صحابك وعايلتك.", features: ["إضاءة ليلية", "فيستيار", "باركينغ"], address: "الحامة، قابس", minPlayers: 8, maxPlayers: 16 },
  { id: "djerba", name: "ملعب جربة", gov: "مدنين", deleg: "جربة حومة السوق", price: 95, format: "5vs5", rating: 4.8, image: nightImg, desc: "ملعب جربة بإضاءة ليلية وعشب جديد: ماتش في جزيرة الأحلام، جوّ صيفي وصحبة باهية. لا تفوّتوش.", features: ["إضاءة ليلية", "فيستيار", "قهوة", "باركينغ"], address: "جربة حومة السوق، مدنين", minPlayers: 6, maxPlayers: 14 },
  { id: "tozeur", name: "ملعب توزر", gov: "توزر", deleg: "توزر", price: 50, format: "5vs5", rating: 4.6, image: indoorImg, desc: "ملعب توزر في قلب الجريد: أرضية باهية، جوّ دافي، وبلاصة ممتازة لماتش مع صحابك بعد نهار طويل.", features: ["إضاءة ليلية", "فيستيار", "باركينغ"], address: "توزر المدينة", minPlayers: 6, maxPlayers: 14 },
];
const STEPS = ["اختيار الولاية والمعتمدية", "مشاهدة الملاعب", "اختيار الملعب", "حجز الموعد", "تأكيد الحجز"];
const SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
const MATCH_MINUTES = 90;
const MATCH_LABEL = "90 دقيقة";
const MATCH_BREAKDOWN = "40 د + راحة 10 د + 40 د = 90 د";
const QUICK_TAGS = ["وصل في وقتو ✅", "خلص في وقتو ✅", "احترم الملعب ✅", "تأخر ❌", "ما جاش ❌"];
const IMAGE_OPTIONS = [
  { key: "night", label: "ملعب ليلي", styleLabel: "ملعب ليلي", emoji: "🌙", src: nightImg },
  { key: "indoor", label: "ملعب مغطى", styleLabel: "ملعب مغطى", emoji: "🏟️", src: indoorImg },
] as const;
type ImageKey = typeof IMAGE_OPTIONS[number]["key"];
function imageForKey(key: string) {
  return key === "indoor" ? indoorImg : nightImg;
}
function imageKeyForSrc(src: string) {
  if (src === indoorImg) return "indoor";
  return "night";
}
function formatPerPerson(total: number, players: number) {
  if (!players) return "—";
  const v = total / players;
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, "");
}
function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }
function normalizePhone(p: string) { return String(p || "").replace(/\D/g, ""); }
function bookerKeyFor(name: string, phone: string) { const ph = normalizePhone(phone); return ph ? `phone:${ph}` : `name:${String(name || "").trim()}`; }
function bookerKeyOfBooking(b: any) { const v = b?.value || {}; return bookerKeyFor(String(v.name || ""), String(v.phone || "")); }
function badgeForRating(avg: number | null, count: number) {
  if (!count || avg === null) return { label: "لاعب جديد", cls: "bg-slate-100 text-slate-700 border-slate-200" };
  if (avg >= 4.5) return { label: "لاعب ثقة ⭐", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  if (avg >= 4.0) return { label: "لاعب ممتاز", cls: "bg-sky-100 text-sky-800 border-sky-200" };
  if (avg >= 3.0) return { label: "لاعب عادي", cls: "bg-amber-100 text-amber-900 border-amber-200" };
  return { label: "يحتاج تحسين", cls: "bg-red-100 text-red-800 border-red-200" };
}
function avgOf(nums: number[]) { if (!nums.length) return null; return nums.reduce((a, c) => a + c, 0) / nums.length; }

function tomorrowISO() { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
function formatDate(iso: string) { if (!iso) return ""; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; }
const AR_DAY_NAMES = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function parseISODate(iso: string) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); }
function toISODate(d: Date) { const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, "0"); const day = String(d.getDate()).padStart(2, "0"); return `${y}-${m}-${day}`; }
function addDaysISO(iso: string, n: number) { const d = parseISODate(iso); d.setDate(d.getDate() + n); return toISODate(d); }
function mondayOf(iso: string) { const d = parseISODate(iso); const diff = (d.getDay() + 6) % 7; d.setDate(d.getDate() - diff); return toISODate(d); }
function weekOffsetForISO(iso: string) { const a = parseISODate(mondayOf(iso)).getTime(); const b = parseISODate(mondayOf(toISODate(new Date()))).getTime(); return Math.round((a - b) / 86400000 / 7); }
function weekDates(weekOffset: number) { const monday = addDaysISO(mondayOf(toISODate(new Date())), weekOffset * 7); return Array.from({ length: 7 }, (_, i) => addDaysISO(monday, i)); }
function dayNameForISO(iso: string) { return AR_DAY_NAMES[parseISODate(iso).getDay()]; }
function formatWeekDay(iso: string) { const d = parseISODate(iso); const month = d.toLocaleDateString("ar-TN", { month: "long" }); return `${dayNameForISO(iso)} ${d.getDate()} ${month}`; }
function bookingMatches(b: any, stadium: Stadium, dateISO: string, slot: string) { const v = b?.value || {}; const sameStadium = v.stadiumId ? String(v.stadiumId) === String(stadium.id) : String(v.stadium || "") === String(stadium.name); return sameStadium && String(v.date || "") === dateISO && String(v.time || "") === slot; }
function blockMatches(b: any, stadium: Stadium, dateISO: string, slot: string) { const v = b?.value || {}; const sameStadium = v.stadiumId ? String(v.stadiumId) === String(stadium.id) : String(v.stadium || "") === String(stadium.name); return sameStadium && String(v.date || "") === dateISO && String(v.time || "") === slot; }
function isSlotTaken(bookingsList: any[], blocksList: any[], stadium: Stadium, dateISO: string, slot: string) { return bookingsList.some(b => bookingMatches(b, stadium, dateISO, slot)) || blocksList.some(b => blockMatches(b, stadium, dateISO, slot)); }
function makeRef() { return `ML-2026-${Math.floor(1000 + Math.random() * 9000)}`; }

async function api(action: string, args: any) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || "مشكلة في الاتصال، عاود جرّب");
  return json.data;
}

export default function App() {
  const [role, setRole] = useState<"player" | "manager">("player");
  const [step, setStep] = useState(1);
  const [gov, setGov] = useState("");
  const [deleg, setDeleg] = useState("");
  const [search, setSearch] = useState("");
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeError, setPlaceError] = useState("");
  const [savedStadiums, setSavedStadiums] = useState<Stadium[]>([]);
  const [stadiumsError, setStadiumsError] = useState("");
  // Manager form
  const [mgrGov, setMgrGov] = useState("");
  const [mgrDeleg, setMgrDeleg] = useState("");
  const [mgrName, setMgrName] = useState("");
  const [mgrPhone, setMgrPhone] = useState("");
  const [mgrPrice, setMgrPrice] = useState("70");
  const [mgrMin, setMgrMin] = useState("6");
  const [mgrMax, setMgrMax] = useState("14");
  // الصورة يحددها صاحب الموقع فقط — المدير ما ينجمش يبدلها
  const [mgrError, setMgrError] = useState("");
  const [mgrSuccess, setMgrSuccess] = useState("");
  const [mgrSaving, setMgrSaving] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [selected, setSelected] = useState<Stadium | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [slot, setSlot] = useState("18:00");
  const [date, setDate] = useState(tomorrowISO());
  const [blocks, setBlocks] = useState<Booking[]>([]);
  const [blocksError, setBlocksError] = useState("");
  const [blockStadiumId, setBlockStadiumId] = useState("");
  const [blockWeekOffset, setBlockWeekOffset] = useState(0);
  const [blockDate, setBlockDate] = useState(tomorrowISO());
  const [blockSaving, setBlockSaving] = useState("");
  const [pendingCancelBooking, setPendingCancelBooking] = useState("");
  const [cancellingBooking, setCancellingBooking] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [players, setPlayers] = useState(10);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [lastBooking, setLastBooking] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [showAllBookings, setShowAllBookings] = useState(false);
  const [playerRatings, setPlayerRatings] = useState<Booking[]>([]);
  const [stadiumRatings, setStadiumRatings] = useState<Booking[]>([]);
  const [decisions, setDecisions] = useState<Booking[]>([]);
  const [ratingsError, setRatingsError] = useState("");
  const [ratingBookingId, setRatingBookingId] = useState("");
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingTags, setRatingTags] = useState<string[]>([]);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSaving, setRatingSaving] = useState(false);
  const [ratingMsg, setRatingMsg] = useState("");
  const [stadiumStars, setStadiumStars] = useState(5);
  const [stadiumComment, setStadiumComment] = useState("");
  const [stadiumRatingSaving, setStadiumRatingSaving] = useState(false);
  const [stadiumRatingMsg, setStadiumRatingMsg] = useState("");
  const [myBookerKey, setMyBookerKey] = useState("");
  const [decisionSaving, setDecisionSaving] = useState("");
  const [stadiumRatingFor, setStadiumRatingFor] = useState("");
  const refInput = useRef<HTMLInputElement>(null);
  const managerFormRef = useRef<HTMLFormElement>(null);

  async function reloadRecords() {
    try {
      const data = await api("records.list", { collection: "bookings" });
      setBookings(Array.isArray(data?.records) ? data.records : []);
      setLoadError("");
    } catch (e) { setLoadError("الحجوزات ما تحمّلتش توا، عاود جرّب بعد شوية."); }
  }
  async function reloadStadiums() {
    try {
      const data = await api("records.list", { collection: "stadiums" });
      const records = Array.isArray(data?.records) ? data.records : [];
      setSavedStadiums(records.map((r: any) => {
        const v = r.value || {};
        const key = typeof v.imageKey === "string" ? v.imageKey : imageKeyForSrc(String(v.image || ""));
        const minP = Number(v.minPlayers || v.min || 6);
        const maxP = Number(v.maxPlayers || v.max || 14);
        return {
          id: String(r.id),
          name: String(v.name || "ملعب"),
          gov: String(v.gov || ""),
          deleg: String(v.deleg || ""),
          price: Number(v.price || 70),
          format: String(v.format || "5vs5"),
          rating: Number(v.rating || 5),
          image: imageForKey(key),
          desc: String(v.desc || "ملعب جديد تسجّل في ملعبي. اتصل بصاحب الملعب على الرقم الموجود باش تتأكد من السوم والتوفر قبل ما تجي."),
          features: Array.isArray(v.features) ? v.features : ["إضاءة ليلية", "فيستيار", "باركينغ"],
          address: String(v.address || `${v.deleg || ""}، ${v.gov || ""}`),
          phone: String(v.phone || ""),
          local: true,
          minPlayers: Number.isFinite(minP) ? minP : 6,
          maxPlayers: Number.isFinite(maxP) ? maxP : 14,
        } as Stadium;
      }));
      setStadiumsError("");
    } catch (e) { setStadiumsError("الملاعب المسجلة ما تحمّلتش توا، عاود جرّب بعد شوية."); }
  }
  async function reloadBlocks() {
    try {
      const data = await api("records.list", { collection: "slot_blocks" });
      setBlocks(Array.isArray(data?.records) ? data.records : []);
      setBlocksError("");
    } catch (e) { setBlocksError("الحجوزات اليدوية ما تحمّلتش توا، عاود جرّب بعد شوية."); }
  }
  async function reloadPlayerRatings() {
    try {
      const data = await api("records.list", { collection: "player_ratings" });
      setPlayerRatings(Array.isArray(data?.records) ? data.records : []);
      setRatingsError("");
    } catch (e) { setRatingsError("تقييمات اللاعبين ما تحمّلتش توا، عاود جرّب بعد شوية."); }
  }
  async function reloadStadiumRatings() {
    try {
      const data = await api("records.list", { collection: "stadium_ratings" });
      setStadiumRatings(Array.isArray(data?.records) ? data.records : []);
    } catch (e) { /* keep loaded stadium ratings */ }
  }
  async function reloadDecisions() {
    try {
      const data = await api("records.list", { collection: "booking_decisions" });
      setDecisions(Array.isArray(data?.records) ? data.records : []);
    } catch (e) { /* keep loaded decisions */ }
  }
  useEffect(() => { reloadRecords(); reloadStadiums(); reloadBlocks(); reloadPlayerRatings(); reloadStadiumRatings(); reloadDecisions(); }, []);

  const isBooked = (stadium: Stadium, dateISO: string, time: string) => isSlotTaken(bookings, blocks, stadium, dateISO, time);
  const bookingForSlot = (stadium: Stadium, dateISO: string, time: string) => bookings.find(b => bookingMatches(b, stadium, dateISO, time));
  const blockForSlot = (stadium: Stadium, dateISO: string, time: string) => blocks.find(b => blockMatches(b, stadium, dateISO, time));

  const allStadiums = useMemo(() => [...STADIUMS, ...savedStadiums], [savedStadiums]);
  const playerRatingByKey = useMemo(() => {
    const m = new Map<string, { avg: number | null; count: number; ratings: any[] }>();
    for (const r of playerRatings) {
      const v = r.value || {};
      const key = bookerKeyFor(String(v.bookerName || v.name || ""), String(v.bookerPhone || v.phone || ""));
      const arr = m.get(key)?.ratings || [];
      arr.push(v);
      const nums = arr.map((x: any) => Number(x.stars || 0)).filter((n: number) => n >= 1 && n <= 5);
      m.set(key, { avg: avgOf(nums), count: nums.length, ratings: arr });
    }
    return m;
  }, [playerRatings]);
  const stadiumRatingById = useMemo(() => {
    const m = new Map<string, { avg: number | null; count: number }>();
    for (const r of stadiumRatings) {
      const v = r.value || {};
      const key = String(v.stadiumId || v.stadium || "");
      const prev = m.get(key);
      const nums = [...(prev ? Array(prev.count).fill(0) : []), Number(v.stars || 0)];
      void nums;
      const all = stadiumRatings.filter((x: any) => String((x.value || {}).stadiumId || (x.value || {}).stadium || "") === key).map((x: any) => Number((x.value || {}).stars || 0)).filter((n: number) => n >= 1 && n <= 5);
      m.set(key, { avg: avgOf(all), count: all.length });
    }
    return m;
  }, [stadiumRatings]);
  function bookerRatingFor(b: any) {
    const key = bookerKeyOfBooking(b);
    const found = playerRatingByKey.get(key);
    if (found) return found;
    return { avg: null, count: 0, ratings: [] as any[] };
  }
  function ratingForBooking(bookingId: string, ref?: string) {
    return playerRatings.find((r: any) => String((r.value || {}).bookingId || "") === String(bookingId) || (ref && String((r.value || {}).bookingRef || "") === String(ref)));
  }
  function stadiumRatingForBooking(bookingId: string, ref?: string) {
    return stadiumRatings.find((r: any) => String((r.value || {}).bookingId || "") === String(bookingId) || (ref && String((r.value || {}).bookingRef || "") === String(ref)));
  }
  function decisionForBooking(bookingId: string) {
    return decisions.find((d: any) => String((d.value || {}).bookingId || "") === String(bookingId));
  }
  function stadiumDisplayRating(s: Stadium) {
    const extra = stadiumRatingById.get(s.id);
    if (extra && extra.count > 0 && extra.avg !== null) {
      const blended = (Number(s.rating || 5) + extra.avg * extra.count) / (1 + extra.count);
      return { rating: Math.round(blended * 10) / 10, count: extra.count };
    }
    return { rating: s.rating, count: 0 };
  }
  const distinctBookers = useMemo(() => {
    const m = new Map<string, { key: string; name: string; phone: string; count: number }>();
    for (const b of bookings) {
      const v = b.value || {};
      const key = bookerKeyOfBooking(b);
      const prev = m.get(key);
      m.set(key, { key, name: String(v.name || "لاعب"), phone: String(v.phone || ""), count: (prev?.count || 0) + 1 });
    }
    return Array.from(m.values());
  }, [bookings]);
  const effectiveMyKey = myBookerKey || (bookings.length ? bookerKeyOfBooking(bookings[bookings.length - 1]) : "");
  const myRatingInfo = effectiveMyKey ? (playerRatingByKey.get(effectiveMyKey) || { avg: null, count: 0, ratings: [] as any[] }) : { avg: null, count: 0, ratings: [] as any[] };
  const myBookingsCount = effectiveMyKey ? bookings.filter(b => bookerKeyOfBooking(b) === effectiveMyKey).length : 0;
  const myBadge = badgeForRating(myRatingInfo.avg, myRatingInfo.count);
  const myBookerLabel = distinctBookers.find(d => d.key === effectiveMyKey);

  const placeResults = useMemo(() => {
    const q = placeQuery.trim();
    if (!q) return [];
    const out: { gov: string; deleg: string }[] = [];
    for (const g of Object.keys(GOVS)) {
      if (g.includes(q)) out.push({ gov: g, deleg: "" });
      for (const d of GOVS[g]) if (d.includes(q)) out.push({ gov: g, deleg: d });
    }
    return out.slice(0, 10);
  }, [placeQuery]);

  const govOptions = useMemo(() => {
    const q = placeQuery.trim();
    if (!q) return Object.keys(GOVS);
    return Object.keys(GOVS).filter(g => g.includes(q) || GOVS[g].some(d => d.includes(q)));
  }, [placeQuery]);

  const delegOptions = useMemo(() => {
    if (!gov) return [];
    const q = placeQuery.trim();
    if (!q) return GOVS[gov];
    return GOVS[gov].filter(d => d.includes(q) || gov.includes(q));
  }, [gov, placeQuery]);

  // FIX 1 — strict filtering: only exact gov AND deleg match (when both chosen)
  const filtered = useMemo(() => {
    let list = allStadiums;
    if (gov && deleg) list = list.filter(s => s.gov === gov && s.deleg === deleg);
    else if (gov) list = list.filter(s => s.gov === gov);
    else if (deleg) list = list.filter(s => s.deleg === deleg);
    const q = search.trim();
    if (q) list = list.filter(s => (s.name + s.gov + s.deleg + s.address).includes(q));
    return list;
  }, [gov, deleg, search, allStadiums]);

  const total = selected ? selected.price : 0;
  const perPerson = selected ? formatPerPerson(selected.price, players) : "—";
  const playersOutOfRange = selected ? (players < selected.minPlayers || players > selected.maxPlayers) : false;
  const placeEmpty = role === "player" && step === 2 && !search.trim() && gov && deleg && filtered.length === 0;
  const emptyPlaceLabel = deleg && gov ? `${deleg}، ${gov}` : (deleg || gov);

  function chooseGov(v: string) { setGov(v); setDeleg(""); setPlaceError(""); }
  function pickPlace(g: string, d: string) {
    setPlaceQuery("");
    setPlaceError("");
    if (!d) { setGov(g); setDeleg(""); return; }
    setGov(g); setDeleg(d); goStep(2);
  }
  function goToStep2() {
    if (!gov || !deleg) { setPlaceError("اختار الولاية والمعتمدية قبل، عيشك."); return; }
    setPlaceError("");
    goStep(2);
  }
  function pickStadium(s: Stadium) {
    setSelected(s);
    setPlayers(clamp(10, s.minPlayers, s.maxPlayers));
    const t = tomorrowISO();
    setDate(t);
    setWeekOffset(weekOffsetForISO(t));
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function chooseSlot(s: string) { setSlot(s); }
  function goStep(n: number) { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function switchRole(next: "player" | "manager") { setRole(next); setMgrError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function resetManagerForm() {
    setEditingId(""); setMgrName(""); setMgrPhone(""); setMgrGov(""); setMgrDeleg(""); setMgrPrice("70"); setMgrMin("6"); setMgrMax("14"); setMgrError("");
  }
  function startEdit(s: Stadium) {
    setEditingId(s.id);
    setMgrName(s.name); setMgrPhone(s.phone || ""); setMgrGov(s.gov); setMgrDeleg(s.deleg);
    setMgrPrice(String(s.price)); setMgrMin(String(s.minPlayers)); setMgrMax(String(s.maxPlayers));
    setMgrError(""); setMgrSuccess("");
    setTimeout(() => managerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function createStadium(input: { name: string; phone: string; gov: string; deleg: string; price: number; minPlayers: number; maxPlayers: number }) {
    const value = {
      name: input.name.trim(),
      phone: input.phone.trim(),
      gov: input.gov,
      deleg: input.deleg,
      price: input.price,
      minPlayers: input.minPlayers,
      maxPlayers: input.maxPlayers,
      format: "5vs5",
      rating: 5,
      imageKey: "night",
      desc: "ملعب جديد تسجّل في ملعبي. اتصل بصاحب الملعب على الرقم الموجود باش تتأكد من السوم والتوفر قبل ما تجي.",
      features: ["إضاءة ليلية", "فيستيار", "باركينغ"],
      address: `${input.deleg}، ${input.gov}`,
    };
    if (editingId) {
      await api("records.replace", { collection: "stadiums", id: editingId, value });
    } else {
      const key = `stadium-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      await api("records.create", { collection: "stadiums", value, idempotency_key: key });
    }
    await reloadStadiums();
    return value;
  }

  function validateManager(): { price: number; min: number; max: number } | null {
    if (!mgrName.trim()) { setMgrError("اكتب اسم الملعب، عيشك."); return null; }
    if (mgrPhone.replace(/\D/g, "").length < 8) { setMgrError("اكتب رقم هاتف صحيح (8 أرقام على الأقل)."); return null; }
    if (!mgrGov || !mgrDeleg) { setMgrError("اختار الولاية والمعتمدية."); return null; }
    const price = Number(mgrPrice);
    if (!Number.isFinite(price) || price < 10 || price > 300) { setMgrError("السوم لازم يكون بين 10 و 300 د."); return null; }
    const min = Number(mgrMin);
    const max = Number(mgrMax);
    if (!Number.isFinite(min) || !Number.isFinite(max)) { setMgrError("اكتب العدد الأدنى والأقصى للاعبين."); return null; }
    if (min < 4) { setMgrError("العدد الأدنى للاعبين لازم يكون 4 على الأقل."); return null; }
    if (max > 22) { setMgrError("العدد الأقصى للاعبين لازم يكون 22 على الأكثر."); return null; }
    if (!(min < max)) { setMgrError("العدد الأدنى لازم يكون أصغر من العدد الأقصى."); return null; }
    return { price, min, max };
  }

  async function submitManager(e: React.FormEvent) {
    e.preventDefault();
    const valid = validateManager();
    if (!valid) return;
    setMgrSaving(true); setMgrError("");
    try {
      const wasEditing = Boolean(editingId);
      const value = await createStadium({ name: mgrName, phone: mgrPhone, gov: mgrGov, deleg: mgrDeleg, price: valid.price, minPlayers: valid.min, maxPlayers: valid.max });
      setMgrSuccess(wasEditing ? `تم تعديل «${value.name}» — يظهر توا بالمعطيات الجديدة.` : `تم تسجيل «${value.name}» في ${value.deleg}، ${value.gov} — يظهر توا للاعبين الكل.`);
      resetManagerForm();
    } catch (err) { setMgrError(err instanceof Error ? err.message : "ما تمش التسجيل، عاود جرّب."); }
    setMgrSaving(false);
  }

  async function cancelBookingRecord(id: string) {
    setPendingCancelBooking("");
    setCancellingBooking(id);
    try {
      await api("records.delete", { collection: "bookings", id });
      await reloadRecords();
      setMgrSuccess("تم إلغاء الحجز — الوقت هذا رجع متاح من جديد.");
    } catch (err) { setMgrError(err instanceof Error ? err.message : "ما تمش الإلغاء، عاود جرّب."); }
    setCancellingBooking("");
  }

  async function toggleManualBlock(stadium: Stadium, dateISO: string, time: string) {
    const existingBlock = blockForSlot(stadium, dateISO, time);
    const existingBooking = bookingForSlot(stadium, dateISO, time);
    if (existingBlock) {
      setBlockSaving(time);
      try { await api("records.delete", { collection: "slot_blocks", id: existingBlock.id }); await reloadBlocks(); setMgrSuccess(`تم فتح ${formatWeekDay(dateISO)} - ${time} في «${stadium.name}».`); } catch (err) { setMgrError(err instanceof Error ? err.message : "ما تمش، عاود جرّب."); }
      setBlockSaving("");
      return;
    }
    if (existingBooking) { setMgrError("هذا الوقت فيه حجز من لاعب — ألغِ الحجز من «الحجوزات الواردة» قبل ما تتصرف فيه."); return; }
    setBlockSaving(time);
    try {
      const value = { stadiumId: stadium.id, stadium: stadium.name, gov: stadium.gov, deleg: stadium.deleg, date: dateISO, dateLabel: formatDate(dateISO), time, reason: "manual" };
      await api("records.create", { collection: "slot_blocks", value, idempotency_key: `block-${stadium.id}-${dateISO}-${time}` });
      await reloadBlocks();
      setMgrSuccess(`تم تسكير ${formatWeekDay(dateISO)} - ${time} في «${stadium.name}» — ما عادش يظهر متاح للاعبين.`);
    } catch (err) { setMgrError(err instanceof Error ? err.message : "ما تمش تسكير الوقت، عاود جرّب."); }
    setBlockSaving("");
  }

  async function deleteStadium(id: string, stadiumName: string) {
    setPendingDelete(null);
    setDeletingId(id);
    try {
      await api("records.delete", { collection: "stadiums", id });
      await reloadStadiums();
      if (editingId === id) resetManagerForm();
      setMgrSuccess(`تم حذف «${stadiumName}».`);
    } catch (err) { setMgrError(err instanceof Error ? err.message : "ما تمش الحذف، عاود جرّب."); }
    setDeletingId("");
  }

  async function createRow(row: any) { return api("records.create", { collection: "bookings", value: row, idempotency_key: `booking-${row.ref}` }); }

  async function submitPlayerRating(booking: any) {
    const v = booking?.value || booking || {};
    const bookingId = String(booking?.id || v.bookingId || v.ref || "");
    if (!bookingId) return;
    if (ratingForBooking(bookingId, String(v.ref || ""))) { setRatingMsg("هذا الحجز تم تقييمه من قبل."); return; }
    setRatingSaving(true); setRatingMsg("");
    try {
      const value = { bookingId, bookingRef: String(v.ref || ""), bookerName: String(v.name || ""), bookerPhone: String(v.phone || ""), stadiumId: String(v.stadiumId || ""), stadium: String(v.stadium || ""), date: String(v.date || ""), dateLabel: String(v.dateLabel || ""), time: String(v.time || ""), stars: ratingStars, tags: ratingTags, comment: ratingComment.trim(), createdLabel: new Date().toLocaleDateString("ar-TN") };
      await api("records.create", { collection: "player_ratings", value, idempotency_key: `player-rating-${bookingId}` });
      await reloadPlayerRatings();
      setRatingMsg(`تم حفظ تقييم اللاعب: ${ratingStars} ⭐ — وصار تقييمو ${(() => { const nums = [...playerRatings.filter((r: any) => bookerKeyFor(String((r.value || {}).bookerName || ""), String((r.value || {}).bookerPhone || "")) === bookerKeyFor(String(v.name || ""), String(v.phone || ""))).map((r: any) => Number((r.value || {}).stars || 0)), ratingStars]; const a = nums.reduce((a2, c) => a2 + c, 0) / nums.length; return a.toFixed(1); })()} ⭐`);
      setRatingBookingId(""); setRatingTags([]); setRatingComment("");
    } catch (e) { setRatingMsg(e instanceof Error ? e.message : "ما تمش حفظ التقييم، عاود جرّب."); }
    setRatingSaving(false);
  }
  async function submitStadiumRating(booking: any) {
    const v = booking?.value || booking || {};
    const bookingId = String(booking?.id || v.bookingId || v.ref || "");
    if (!bookingId) return;
    if (stadiumRatingForBooking(bookingId, String(v.ref || ""))) { setStadiumRatingMsg("قيّمت الملعب هذا من قبل على الحجز هذا."); return; }
    setStadiumRatingSaving(true); setStadiumRatingMsg("");
    try {
      const value = { bookingId, bookingRef: String(v.ref || ""), stadiumId: String(v.stadiumId || ""), stadium: String(v.stadium || ""), bookerName: String(v.name || ""), stars: stadiumStars, comment: stadiumComment.trim(), createdLabel: new Date().toLocaleDateString("ar-TN") };
      await api("records.create", { collection: "stadium_ratings", value, idempotency_key: `stadium-rating-${bookingId}` });
      await reloadStadiumRatings();
      setStadiumRatingMsg(`شكراً! قيّمت «${String(v.stadium || "الملعب")}» بـ ${stadiumStars} ⭐`);
      setStadiumRatingFor(""); setStadiumComment("");
    } catch (e) { setStadiumRatingMsg(e instanceof Error ? e.message : "ما تمش حفظ تقييم الملعب، عاود جرّب."); }
    setStadiumRatingSaving(false);
  }
  async function decideBooking(booking: any, decision: "accepted" | "rejected") {
    const v = booking?.value || {};
    const bookingId = String(booking?.id || "");
    if (!bookingId) return;
    setDecisionSaving(bookingId);
    try {
      const value = { bookingId, bookingRef: String(v.ref || ""), bookerName: String(v.name || ""), bookerPhone: String(v.phone || ""), decision, createdLabel: new Date().toLocaleDateString("ar-TN") };
      await api("records.create", { collection: "booking_decisions", value, idempotency_key: `decision-${bookingId}` });
      await reloadDecisions();
      setMgrSuccess(decision === "accepted" ? `تم قبول حجز «${String(v.name || "اللاعب")}» — تقييمو يبقى مسجّل.` : `تم رفض حجز «${String(v.name || "اللاعب")}» بسبب التقييم المنخفض.`);
    } catch (e) { setMgrError(e instanceof Error ? e.message : "ما تمش، عاود جرّب."); }
    setDecisionSaving("");
  }

  async function confirmBooking() {
    if (!selected) return;
    if (playersOutOfRange) { setSaveError(`الملعب هذا يقبل من ${selected.minPlayers} لـ ${selected.maxPlayers} لاعب برك`); return; }
    if (!name.trim() || phone.replace(/\D/g, "").length < 8 || !date) { setSaveError("عمّر الاسم ورقم الهاتف واختار اليوم، عيشك."); return; }
    setSaving(true); setSaveError("");
    // Re-check against saved records right before confirming, so a slot taken by someone else is refused.
    let freshBookings = bookings; let freshBlocks = blocks;
    try {
      const [bData, kData] = await Promise.all([api("records.list", { collection: "bookings" }), api("records.list", { collection: "slot_blocks" })]);
      if (Array.isArray(bData?.records)) { freshBookings = bData.records; setBookings(freshBookings); }
      if (Array.isArray(kData?.records)) { freshBlocks = kData.records; setBlocks(freshBlocks); }
    } catch { /* keep the loaded lists and try the write; the error below will surface if it fails */ }
    if (isSlotTaken(freshBookings, freshBlocks, selected, date, slot)) { setSaving(false); setSaveError("هذا الوقت تحجز توا، اختار وقت آخر"); return; }
    const ref = makeRef();
    const row = { ref, stadiumId: selected.id, stadium: selected.name, gov: selected.gov, deleg: selected.deleg, date, dateLabel: formatDate(date), time: slot, duration: 1.5, durationLabel: MATCH_LABEL, matchBreakdown: MATCH_BREAKDOWN, total, perPerson: Number(formatPerPerson(selected.price, players)), perPersonLabel: `${formatPerPerson(selected.price, players)} د`, name: name.trim(), phone: phone.trim(), players, minPlayers: selected.minPlayers, maxPlayers: selected.maxPlayers, createdLabel: new Date().toLocaleDateString("ar-TN") };
    let saved = 0; let error: string | null = null;
    try { await createRow(row); saved = 1; } catch (e) { error = e instanceof Error ? e.message : String(e); }
    let reloadError: string | null = null;
    try { await reloadRecords(); } catch (e) { reloadError = e instanceof Error ? e.message : String(e); }
    setSaving(false);
    if (error || reloadError) { setSaveError(error || reloadError || "ما تمش الحجز."); return; }
    if (saved === 1) { setLastBooking(row); setStep(5); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  function copyRef() {
    if (!lastBooking || !refInput.current) return;
    refInput.current.select();
    try { document.execCommand("copy"); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }
  function startAgain() { setStep(1); setSelected(null); setName(""); setPhone(""); setLastBooking(null); setSaveError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  const qrCells = useMemo(() => {
    const seed = (lastBooking?.ref || "ML-2026-0000").split("").reduce((a: number, c: string) => a + c.charCodeAt(0), 0);
    return Array.from({ length: 81 }, (_, i) => ((i * 7 + seed) % 5) < 2);
  }, [lastBooking]);

  const stepTitle = STEPS[step - 1];

  function WeekPicker({ value, onPick, offset, onOffset }: { value: string; onPick: (iso: string) => void; offset: number; onOffset: (n: number) => void }) {
    const days = weekDates(offset);
    const today = toISODate(new Date());
    return (
      <div>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="font-black">اختار اليوم</p>
          <div className="flex gap-1.5 flex-wrap">
            <button type="button" onClick={() => onOffset(Math.max(0, offset - 1))} disabled={offset === 0} className="px-3 py-2 rounded-full border font-extrabold text-[12px] disabled:opacity-40">‹ الأسبوع اللي فات</button>
            <button type="button" onClick={() => onOffset(0)} className={`px-3 py-2 rounded-full font-extrabold text-[12px] ${offset === 0 ? "bg-[var(--dark)] text-white" : "border"}`}>الأسبوع هذا</button>
            <button type="button" onClick={() => onOffset(offset + 1)} className={`px-3 py-2 rounded-full font-extrabold text-[12px] ${offset === 1 ? "bg-[var(--dark)] text-white" : "border"}`}>الأسبوع الجاي ›</button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mt-3" role="radiogroup" aria-label="أيام الأسبوع">
          {days.map(iso => {
            const past = iso < today;
            const active = value === iso;
            const d = parseISODate(iso);
            return (
              <button key={iso} type="button" role="radio" aria-checked={active} disabled={past} onClick={() => onPick(iso)} className={`rounded-xl sm:rounded-2xl border-2 py-2 sm:py-3 px-0.5 text-center ${active ? "border-[var(--green)] bg-emerald-50 shadow" : past ? "border-slate-100 bg-slate-50 text-slate-300" : "border-slate-200 bg-white"}`}>
                <span className="block text-[10px] sm:text-[12px] font-extrabold leading-tight">{dayNameForISO(iso)}</span>
                <span className="block font-black text-[17px] sm:text-[20px] leading-tight">{d.getDate()}</span>
                <span className="block text-[10px] sm:text-[11px] font-bold text-slate-500 leading-tight">{d.toLocaleDateString("ar-TN", { month: "long" })}</span>
                {active && <span className="block text-[10px] font-black text-[var(--green)]">مختار ✓</span>}
                {past && <span className="block text-[10px] font-bold">فات</span>}
              </button>
            );
          })}
        </div>
        <p className="text-[13px] font-bold text-slate-500 mt-2">الأسبوع يبدا من الإثنين. الحجز: <b className="text-[var(--ink)]">{formatWeekDay(value)} - {slot} - {MATCH_LABEL}</b></p>
      </div>
    );
  }

  function PlayersControl() {
    if (!selected) return null;
    return (
      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="label !mb-0">عدد اللاعبين</span>
          <span className="text-[13px] font-bold text-slate-500">الملعب هذا يقبل من {selected.minPlayers} لـ {selected.maxPlayers} لاعب</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <button type="button" aria-label="نقص لاعب" onClick={() => setPlayers(p => clamp(p - 1, 4, 22))} className="w-11 h-11 shrink-0 rounded-xl bg-slate-100 font-black text-[20px]">−</button>
          <input aria-label="عدد اللاعبين" type="range" min={4} max={22} value={players} onChange={e => setPlayers(Number(e.target.value))} className="flex-1 accent-emerald-600" />
          <button type="button" aria-label="زيد لاعب" onClick={() => setPlayers(p => clamp(p + 1, 4, 22))} className="w-11 h-11 shrink-0 rounded-xl bg-slate-100 font-black text-[20px]">+</button>
          <span className="w-12 text-center font-black text-[20px] text-[var(--green)]">{players}</span>
        </div>
        <div className="flex justify-between text-[12px] font-bold text-slate-400"><span>4</span><span>22</span></div>
        {playersOutOfRange && <p role="alert" className="mt-2 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-[14px] font-bold">الملعب هذا يقبل من {selected.minPlayers} لـ {selected.maxPlayers} لاعب برك</p>}
      </div>
    );
  }

  function PriceBoxes() {
    if (!selected) return null;
    return (
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center">
          <p className="font-extrabold text-[13px] text-emerald-900">سوم الفرد</p>
          <p className="font-black text-[24px] text-emerald-700 leading-tight">{perPerson} د</p>
          <p className="text-[12px] font-bold text-slate-500">{total} د ÷ {players} لاعب</p>
        </div>
        <div className="bg-[var(--dark)] text-white rounded-2xl p-4 text-center">
          <p className="font-extrabold text-[13px] text-emerald-300">سوم الفريق كامل</p>
          <p className="font-black text-[24px] leading-tight">{total} د</p>
          <p className="text-[12px] font-bold text-slate-300">لـ {MATCH_LABEL} • {MATCH_BREAKDOWN}</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" lang="ar" data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--surface)" }} className="overflow-x-clip">
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-30 bg-[var(--dark)] text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <button onClick={() => goStep(1)} className="flex items-center gap-2 font-black text-[22px] leading-none" aria-label="ملعبي - الرئيسية">
            <span className="w-10 h-10 rounded-2xl bg-[var(--green)] grid place-items-center text-[22px]">⚽</span>
            <span>ملعبي <span className="text-[13px] font-bold text-emerald-300 block leading-none">Mal3bi</span></span>
          </button>
          <div className="flex-1 min-w-[170px] max-w-md mx-auto">
            <label className="sr-only" htmlFor="search">لوّج على ملعب</label>
            <input id="search" value={search} onChange={e => { setSearch(e.target.value); if (e.target.value && step !== 2) setStep(2); }} placeholder="لوّج على ملعب، بلاصة..." className="w-full rounded-full bg-white/10 border border-white/20 px-4 py-2.5 text-[14px] placeholder:text-slate-300" />
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full p-1" role="group" aria-label="اختار دورك">
            <button onClick={() => switchRole("player")} aria-pressed={role === "player"} className={`px-4 py-2 rounded-full font-extrabold text-[13px] ${role === "player" ? "bg-white text-[var(--dark)]" : "text-white"}`}>🧑‍🤝‍🧑 نحجز</button>
            <button onClick={() => switchRole("manager")} aria-pressed={role === "manager"} className={`px-4 py-2 rounded-full font-extrabold text-[13px] ${role === "manager" ? "bg-[var(--green)] text-white" : "text-white"}`}>🏟️ مدير ملعب</button>
          </div>
          <button onClick={() => { setShowAllBookings(true); document.getElementById("my-bookings")?.scrollIntoView({ behavior: "smooth" }); }} className="bg-white text-[var(--dark)] font-extrabold text-[13px] px-4 py-2.5 rounded-full">حجوزاتي • {bookings.length}</button>
        </div>
        <div className="bg-[#16203a]"><div className="max-w-6xl mx-auto px-4 py-2 flex gap-4 text-[13px] font-bold overflow-x-auto no-scrollbar whitespace-nowrap"><span className="text-emerald-400">● اليوم متوفر</span><span>أحسن الأسوام في تونس</span><span>الحجز في دقيقة</span><span>من غير كلمة سر — اختار دورك وشوف الواجهة المناسبة</span></div></div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-10">
        {role === "manager" ? (
          <>
            <section className="bg-white rounded-[22px] shadow-sm border border-slate-100 mt-4 p-4 sm:p-5">
              <p className="text-[13px] font-bold text-[var(--green)]">مدير الملعب</p>
              <h1 className="text-[22px] sm:text-[28px] font-black leading-tight">لوحة مدير الملعب</h1>
              <p className="text-slate-500 font-bold text-[14px] mt-1">سجّل ملعبك وخليه يظهر للاعبين الكل في القايمة. الملاعب المسجلة يشوفوها الكل.</p>
            </section>

            {stadiumsError && <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-[14px] font-bold">{stadiumsError}</p>}
            {mgrSuccess && <p className="mt-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-[14px] font-bold">{mgrSuccess}</p>}

            <section className="mt-4 grid lg:grid-cols-[1.1fr_.9fr] gap-4 items-start">
              <form ref={managerFormRef} onSubmit={submitManager} className="bg-white rounded-[26px] border shadow-sm p-5 sm:p-6">
                <h2 className="text-[22px] font-black">{editingId ? "تعديل ملعب" : "أضف ملعب جديد"}</h2>
                <p className="text-slate-500 font-bold text-[14px] mt-1">عمّر المعطيات، والتصويرة يحددها صاحب الموقع.</p>
                <div className="grid sm:grid-cols-2 gap-4 mt-5">
                  <div><label className="label" htmlFor="mgr-name">اسم الملعب</label><input id="mgr-name" className="field" value={mgrName} onChange={e => setMgrName(e.target.value)} placeholder="مثال: ملعب النور" /></div>
                  <div><label className="label" htmlFor="mgr-phone">الهاتف</label><input id="mgr-phone" className="field" value={mgrPhone} onChange={e => setMgrPhone(e.target.value)} placeholder="مثال: 55 123 456" inputMode="tel" autoComplete="tel" /></div>
                  <div><label className="label" htmlFor="mgr-gov">الولاية</label><select id="mgr-gov" className="field" value={mgrGov} onChange={e => { setMgrGov(e.target.value); setMgrDeleg(""); }}><option value="">اختار الولاية...</option>{Object.keys(GOVS).map(g => <option key={g} value={g}>{g}</option>)}</select></div>
                  <div><label className="label" htmlFor="mgr-deleg">المعتمدية</label><select id="mgr-deleg" className="field" value={mgrDeleg} onChange={e => setMgrDeleg(e.target.value)} disabled={!mgrGov}><option value="">{mgrGov ? "اختار المعتمدية..." : "اختار الولاية قبل"}</option>{mgrGov && GOVS[mgrGov].map(d => <option key={d} value={d}>{d}</option>)}</select></div>
                  <div><label className="label" htmlFor="mgr-price">سوم الحجز للفريق كامل لـ 90 دقيقة (د)</label><input id="mgr-price" className="field" type="number" min={10} max={300} value={mgrPrice} onChange={e => setMgrPrice(e.target.value)} /></div>
                  <div><label className="label" htmlFor="mgr-min">العدد الأدنى للاعبين</label><input id="mgr-min" className="field" type="number" min={4} max={22} value={mgrMin} onChange={e => setMgrMin(e.target.value)} placeholder="مثال: 6" /></div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="mgr-max">العدد الأقصى للاعبين</label><input id="mgr-max" className="field" type="number" min={4} max={22} value={mgrMax} onChange={e => setMgrMax(e.target.value)} placeholder="مثال: 14" /></div>
                </div>
                <div className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 flex items-start gap-3">
                  <span aria-hidden="true" className="text-[22px] leading-none mt-0.5">🔒</span>
                  <div>
                    <p className="font-extrabold text-[15px] text-slate-800">تصويرة الملعب: يحددها صاحب الموقع فقط. المدير ما ينجمش يبدلها.</p>
                    <p className="text-[13px] font-bold text-slate-500 mt-1">الملعب الجديد ياخذ تصويرة ثابتة يحددها الموقع، والملاعب الموجودة تبقى بالتصاور متاعها.</p>
                  </div>
                </div>
                {mgrError && <p role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-[14px] font-bold">{mgrError}</p>}
                <div className="flex gap-2 mt-5">
                  {editingId && <button type="button" onClick={resetManagerForm} className="px-5 border font-extrabold rounded-xl py-4">إلغاء التعديل</button>}
                  <button disabled={mgrSaving} className="flex-1 bg-[var(--green)] disabled:opacity-60 text-white font-black text-[17px] py-4 rounded-xl">{mgrSaving ? "قاعدين نسجّلو..." : editingId ? "حفظ التعديل ✓" : "سجّل ملعبي ✓"}</button>
                </div>
              </form>

              <div className="bg-[var(--dark)] text-white rounded-[26px] p-5">
                <h2 className="font-black text-[19px]">الملاعب المسجلة ({savedStadiums.length})</h2>
                <p className="text-slate-300 font-bold text-[13px] mt-1">هاذم الملاعب اللي تسجّلو من المديرين، ويظهرو للاعبين الكل.</p>
                {savedStadiums.length === 0 ? (
                  <p className="mt-4 bg-white/10 rounded-2xl p-4 font-bold text-[14px] text-slate-200">مازال ما فماش ملعب مسجل. سجّل أول ملعب من الفورم.</p>
                ) : (
                  <div className="space-y-3 mt-4">
                    {savedStadiums.map(s => (
                      <article key={s.id} className="bg-white text-[var(--ink)] rounded-2xl overflow-hidden flex gap-3 p-3">
                        <img src={s.image} alt={s.name} className="w-[86px] h-[86px] rounded-xl object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-black leading-tight [overflow-wrap:anywhere]">{s.name}</h3>
                          <p className="text-slate-500 font-bold text-[13px]">📍 {s.deleg}، {s.gov} • {s.price} د / 90 د</p>
                          <p className="text-slate-500 font-bold text-[13px]">من {s.minPlayers} لـ {s.maxPlayers} لاعب • سوم الفرد يبدا من {formatPerPerson(s.price, s.maxPlayers)} د</p>
                          <p className="text-slate-500 font-bold text-[13px]">📞 {s.phone || "—"}</p>
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            <button onClick={() => startEdit(s)} className="text-[12px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full">تعديل ملعب</button>
                            {pendingDelete?.id === s.id ? (
                              <span className="inline-flex gap-1.5">
                                <button disabled={deletingId === s.id} onClick={() => deleteStadium(s.id, s.name)} className="bg-red-600 disabled:opacity-60 text-white text-[12px] font-extrabold px-3 py-1.5 rounded-full">{deletingId === s.id ? "قاعدين نحذفو..." : "أي، احذف"}</button>
                                <button onClick={() => setPendingDelete(null)} className="bg-white border text-[12px] font-extrabold px-3 py-1.5 rounded-full">إلغاء</button>
                              </span>
                            ) : (
                              <button disabled={deletingId === s.id} onClick={() => setPendingDelete({ id: s.id, name: s.name })} className="text-[12px] font-extrabold text-red-700 bg-red-50 border border-red-100 px-3 py-1.5 rounded-full disabled:opacity-60">{deletingId === s.id ? "قاعدين نحذفو..." : "حذف الملعب"}</button>
                            )}
                          </div>
                          {pendingDelete?.id === s.id && <p className="mt-2 bg-red-50 border border-red-100 rounded-xl p-2 text-[12px] font-extrabold text-red-800">متأكد تحذف «{s.name}»؟</p>}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <button onClick={() => switchRole("player")} className="mt-5 w-full bg-white text-[var(--dark)] font-black py-3.5 rounded-xl">شوف كيفاش يبان للاعبين ←</button>
              </div>
            </section>

            <section className="mt-4 bg-white rounded-[26px] border shadow-sm p-5 sm:p-6">
              <h2 className="text-[21px] font-black">الحجوزات الواردة ({bookings.length})</h2>
              <p className="text-slate-500 font-bold text-[14px] mt-1">حجوزات اللاعبين المحفوظة. إلغاء حجز يرجّع وقتو متاح من جديد للكل.</p>
              {blocksError && <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-[14px] font-bold">{blocksError}</p>}
              {bookings.length === 0 ? <p className="mt-4 bg-slate-50 rounded-xl p-4 font-bold text-slate-500">مازال ما فماش حجوزات واردة.</p> : (
                <div className="grid sm:grid-cols-2 gap-3 mt-4">{[...bookings].sort((a, b) => String((a.value || {}).date || "").localeCompare(String((b.value || {}).date || "")) || String((a.value || {}).time || "").localeCompare(String((b.value || {}).time || ""))).map(b => { const v = b.value || {}; const br = bookerRatingFor(b); const bBadge = badgeForRating(br.avg, br.count); const existingRating = ratingForBooking(b.id, String(v.ref || "")); const dec = decisionForBooking(b.id); const isLow = br.avg !== null && br.avg < 3; return (
                  <article key={b.id} className="border rounded-2xl p-4 bg-emerald-50/50">
                    <div className="flex justify-between gap-2"><h3 className="font-black [overflow-wrap:anywhere]">{v.stadium || "ملعب"}</h3><span className="bg-[var(--green)] text-white text-[11px] font-black px-2 py-1 rounded-full h-fit">{v.ref}</span></div>
                    <p className="text-slate-600 font-bold text-[13px] mt-1">📍 {v.deleg}، {v.gov} • {v.date ? formatWeekDay(String(v.date)) : v.dateLabel} • {v.time} • {v.players} لاعب</p>
                    <p className="font-bold text-[13px] mt-1">باسم: {v.name} • 📞 {v.phone} • {v.total} د</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={`text-[12px] font-black px-3 py-1.5 rounded-full border ${bBadge.cls}`}>{bBadge.label}</span>
                      <span className="text-[13px] font-black">تقييم اللاعب: {br.avg !== null ? `${br.avg.toFixed(1)} ⭐ (${br.count} تقييم)` : "ما عندوش تقييم توا"} • {myBookingsCount && false ? "" : ""}{bookings.filter((x: any) => bookerKeyOfBooking(x) === bookerKeyOfBooking(b)).length} حجز</span>
                    </div>
                    {isLow && (
                      <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
                        <p role="alert" className="text-[13px] font-black text-amber-900">⚠️ تنبيه: تقييم هذا اللاعب منخفض ({br.avg !== null ? br.avg.toFixed(1) : "—"} ⭐) - تأكد قبل القبول</p>
                        {dec ? (
                          <p className="text-[13px] font-extrabold mt-2">{(dec.value || {}).decision === "accepted" ? "تم القبول ✓" : "تم الرفض ❌"}</p>
                        ) : (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            <button disabled={decisionSaving === b.id} onClick={() => decideBooking(b, "accepted")} className="bg-emerald-600 disabled:opacity-60 text-white text-[13px] font-extrabold px-4 py-2 rounded-full">{decisionSaving === b.id ? "قاعدين..." : "قبول ✓"}</button>
                            <button disabled={decisionSaving === b.id} onClick={() => decideBooking(b, "rejected")} className="bg-red-600 disabled:opacity-60 text-white text-[13px] font-extrabold px-4 py-2 rounded-full">{decisionSaving === b.id ? "قاعدين..." : "رفض ✕"}</button>
                          </div>
                        )}
                      </div>
                    )}
                    {existingRating ? (
                      <div className="mt-2 bg-white border border-emerald-100 rounded-xl p-3">
                        <p className="text-[13px] font-black text-emerald-800">تم تقييمه: {Number((existingRating.value || {}).stars || 0)} ⭐ — تم التقييم ✓</p>
                        {Array.isArray((existingRating.value || {}).tags) && (existingRating.value || {}).tags.length > 0 && <p className="text-[12px] font-bold text-slate-600 mt-1">{((existingRating.value || {}).tags as string[]).join(" • ")}</p>}
                        {(existingRating.value || {}).comment && <p className="text-[13px] font-bold text-slate-700 mt-1 [overflow-wrap:anywhere]">«{(existingRating.value || {}).comment}»</p>}
                      </div>
                    ) : (
                      <div className="mt-2">
                        {ratingBookingId === b.id ? (
                          <div className="bg-white border rounded-xl p-3">
                            <p className="font-black text-[14px]">قيّم اللاعب: {v.name}</p>
                            <div className="flex gap-1 mt-2" role="radiogroup" aria-label="عدد النجوم">
                              {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-label={`${n} نجوم`} onClick={() => setRatingStars(n)} className={`text-[28px] leading-none ${n <= ratingStars ? "text-amber-400" : "text-slate-300"}`}>★</button>)}
                              <span className="font-black text-[14px] self-center mr-1">{ratingStars} ⭐</span>
                            </div>
                            <p className="font-extrabold text-[13px] mt-2">وسوم سريعة:</p>
                            <div className="flex flex-wrap gap-1.5 mt-1">{QUICK_TAGS.map(t => <button key={t} type="button" aria-pressed={ratingTags.includes(t)} onClick={() => setRatingTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])} className={`text-[12px] font-extrabold px-3 py-1.5 rounded-full border ${ratingTags.includes(t) ? "bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-white border-slate-200"}`}>{t}</button>)}</div>
                            <label className="label mt-3" htmlFor={`rating-comment-${b.id}`}>تعليق (اختياري)</label>
                            <textarea id={`rating-comment-${b.id}`} value={ratingComment} onChange={e => setRatingComment(e.target.value)} placeholder="مثال: لاعب محترم ووصل في وقتو" className="field min-h-[70px]" />
                            <div className="flex gap-2 mt-3 flex-wrap">
                              <button disabled={ratingSaving} onClick={() => submitPlayerRating(b)} className="bg-[var(--green)] disabled:opacity-60 text-white font-extrabold px-4 py-2.5 rounded-full text-[13px]">{ratingSaving ? "قاعدين نحفظو..." : "حفظ التقييم ✓"}</button>
                              <button onClick={() => { setRatingBookingId(""); setRatingTags([]); setRatingComment(""); }} className="border font-extrabold px-4 py-2.5 rounded-full text-[13px]">إلغاء</button>
                            </div>
                          </div>
                        ) : (
                          <button onClick={() => { setRatingBookingId(b.id); setRatingStars(5); setRatingTags([]); setRatingComment(""); setRatingMsg(""); }} className="mt-1 bg-[var(--dark)] text-white text-[13px] font-extrabold px-4 py-2 rounded-full">⭐ قيّم اللاعب</button>
                        )}
                      </div>
                    )}
                    {ratingMsg && ratingBookingId === "" && <p className="mt-2 text-[13px] font-bold text-emerald-800">{ratingMsg}</p>}
                    {pendingCancelBooking === b.id ? (
                      <span className="inline-flex gap-2 mt-3 flex-wrap"><button disabled={cancellingBooking === b.id} onClick={() => cancelBookingRecord(b.id)} className="bg-red-600 disabled:opacity-60 text-white text-[13px] font-extrabold px-4 py-2 rounded-full">{cancellingBooking === b.id ? "قاعدين نلغيو..." : "أي، إلغاء الحجز"}</button><button onClick={() => setPendingCancelBooking("")} className="bg-white border text-[13px] font-extrabold px-4 py-2 rounded-full">تراجع</button></span>
                    ) : (
                      <button disabled={cancellingBooking === b.id} onClick={() => setPendingCancelBooking(b.id)} className="mt-3 bg-red-50 border border-red-100 text-red-700 text-[13px] font-extrabold px-4 py-2 rounded-full disabled:opacity-60">إلغاء الحجز</button>
                    )}
                    {pendingCancelBooking === b.id && <p className="mt-2 bg-red-50 border border-red-100 rounded-xl p-2 text-[12px] font-extrabold text-red-800">متأكد تلغي حجز «{v.stadium}» في {v.date ? formatWeekDay(String(v.date)) : ""} - {v.time}؟ الوقت يرجع متاح.</p>}
                  </article>); })}</div>
              )}
            </section>

            <section className="mt-4 bg-white rounded-[26px] border shadow-sm p-5 sm:p-6">
              <h2 className="text-[21px] font-black">سكّر وقت يدوياً</h2>
              <p className="text-slate-500 font-bold text-[14px] mt-1">اختار ملعب، يوم من الأسبوع، ووقت — اضغط على الوقت باش تسكّرو (محجوز). اضغط مرة أخرى باش تفتحو من جديد. الوقت اللي فيه حجز لاعب لازم تلغيه من «الحجوزات الواردة» قبل.</p>
              <div className="mt-4"><label className="label" htmlFor="block-stadium">الملعب</label><select id="block-stadium" className="field" value={blockStadiumId} onChange={e => setBlockStadiumId(e.target.value)}><option value="">اختار الملعب...</option>{allStadiums.map(s => <option key={s.id} value={s.id}>{s.name} — {s.deleg}، {s.gov}</option>)}</select></div>
              {blockStadiumId && (() => { const st = allStadiums.find(s => s.id === blockStadiumId); if (!st) return null; return (<><div className="mt-4"><WeekPicker value={blockDate} onPick={setBlockDate} offset={blockWeekOffset} onOffset={setBlockWeekOffset} /></div><div className="grid grid-cols-4 gap-2 mt-3">{SLOTS.map(t => { const bk = bookingForSlot(st, blockDate, t); const bl = blockForSlot(st, blockDate, t); const isManual = Boolean(bl); return <button key={t} type="button" disabled={Boolean(bk)} onClick={() => toggleManualBlock(st, blockDate, t)} className={`slot-btn py-3 rounded-xl font-black text-[13px] ${bk ? "bg-slate-100 text-slate-400 line-through" : isManual ? "bg-slate-800 text-white" : "bg-emerald-50 text-emerald-800 border border-emerald-100"}`}>{t}<span className="block text-[10px] font-bold">{bk ? `محجوز • ${bk.value?.name || ""}` : isManual ? (blockSaving === t ? "قاعدين..." : "محجوز يدوياً • اضغط تفتح") : "متاح • اضغط تسكّر"}</span></button>; })}</div><p className="text-[13px] font-bold text-slate-500 mt-2">الحجز الحالي: <b className="text-[var(--ink)]">{formatWeekDay(blockDate)} - {slot} - {MATCH_LABEL}</b> (الوقت المختار في الحجز يتبدل من فوق، موش من هنا).</p></>); })()}
            </section>
          </>
        ) : (
          <>
        <section className="bg-white rounded-[22px] shadow-sm border border-slate-100 mt-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div><p className="text-[13px] font-bold text-[var(--green)]">رحلتك معانا</p><h1 className="text-[22px] sm:text-[28px] font-black leading-tight">{step}. {stepTitle}</h1></div>
            <div className="text-left shrink-0"><span className="text-[28px] font-black text-[var(--green)]">{step}</span><span className="text-slate-400 font-bold"> / 5</span></div>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[var(--green)] rounded-full transition-all duration-500" style={{ width: `${step * 20}%` }} /></div>
          <div className="grid grid-cols-5 gap-1 mt-3">
            {STEPS.map((s, i) => (
              <button key={s} onClick={() => { if (i + 1 < step || (i + 1 === 3 && selected)) goStep(i + 1); }} className={`rounded-xl px-1 py-2 text-[11px] sm:text-[12px] font-extrabold leading-tight min-h-[44px] ${step === i + 1 ? "bg-[var(--green)] text-white" : step > i + 1 ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-500"}`}>
                <span className="block text-[14px]">{i + 1}</span>{s}
              </button>
            ))}
          </div>
        </section>

        {loadError && <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-[14px] font-bold">{loadError}</p>}
        {stadiumsError && <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-[14px] font-bold">{stadiumsError}</p>}

        {step === 1 && (
          <section className="mt-4 grid lg:grid-cols-[1.15fr_.85fr] gap-4 items-start">
            <div className="bg-[var(--dark)] text-white rounded-[26px] overflow-hidden shadow-lg">
              <div className="p-5 sm:p-7">
                <h2 className="text-[28px] sm:text-[36px] font-black leading-[1.15]">وين تحب تلعب <span className="text-emerald-400">اليوم؟</span></h2>
                <p className="text-slate-300 font-bold mt-2 leading-relaxed">اختار الولاية والمعتمدية، واحنا نورّيوك أقرب الملاعب ليك بالسوم والتصاور.</p>
                <p className="mt-3 inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-[14px] font-black text-emerald-300">🗺️ 24 ولاية - أكثر من 260 معتمدية</p>
                <div className="mt-5">
                  <label className="label text-white" htmlFor="place-search">لوّج على ولاية أو معتمدية بالكتابة</label>
                  <input id="place-search" value={placeQuery} onChange={e => setPlaceQuery(e.target.value)} placeholder="مثال: سوسة، رواد، جربة..." className="w-full rounded-2xl bg-white text-[var(--ink)] border border-white/20 px-4 py-3.5 text-[15px] font-bold placeholder:text-slate-400" />
                  {placeQuery.trim() && (
                    <div className="mt-2 bg-white rounded-2xl overflow-hidden shadow-lg max-h-[220px] overflow-y-auto">
                      {placeResults.length === 0 ? <p className="text-slate-500 font-bold text-[14px] px-4 py-3">ما لقيناش بلاصة بالاسم هذا. جرّب كلمة أخرى.</p> : placeResults.map((r, idx) => (
                        <button key={`${r.gov}-${r.deleg}-${idx}`} type="button" onClick={() => pickPlace(r.gov, r.deleg)} className="w-full text-right px-4 py-3 font-extrabold text-[14px] text-[var(--ink)] hover:bg-emerald-50 border-b border-slate-100 last:border-0">
                          📍 {r.deleg ? `${r.deleg}، ${r.gov}` : r.gov}
                          <span className="block text-[12px] font-bold text-slate-500">{r.deleg ? "معتمدية" : "ولاية — اختار معتمدية منها"}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-5">
                  <div><label className="label text-white" htmlFor="gov">الولاية</label><select id="gov" value={gov} onChange={e => chooseGov(e.target.value)} className="field"><option value="">اختار الولاية...</option>{govOptions.map(g => <option key={g} value={g}>{g}</option>)}</select></div>
                  <div><label className="label text-white" htmlFor="deleg">المعتمدية</label><select id="deleg" value={deleg} onChange={e => setDeleg(e.target.value)} disabled={!gov} className="field disabled:opacity-50"><option value="">{gov ? "اختار المعتمدية..." : "اختار الولاية قبل"}</option>{gov && delegOptions.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
                </div>
                {gov && <p className="text-[13px] font-bold text-emerald-300 mt-3">في {gov} فما {GOVS[gov].length} معتمدية{deleg ? ` — اخترت: ${deleg}` : " — اختار معتمدية ولا شوف الكل"}.</p>}
                {placeError && <p role="alert" className="mt-3 bg-red-500/20 border border-red-400/40 text-red-100 rounded-xl px-4 py-3 text-[14px] font-bold">{placeError}</p>}
                <button onClick={goToStep2} className="mt-4 w-full bg-[var(--green)] hover:bg-emerald-600 text-white font-black text-[17px] py-4 rounded-2xl shadow-lg">شوف الملاعب ⚽</button>
                <p className="text-[13px] text-slate-400 font-bold mt-3 text-center">لازم تختار الولاية والمعتمدية باش تشوف كان ملاعب البلاصة هاذيكا.</p>
              </div>
              <div className="px-5 sm:px-7 pb-5"><p className="font-extrabold text-[14px] mb-2">بلايص مشهورة:</p><div className="flex flex-wrap gap-2">{["نابل", "سوسة", "تونس", "سيدي بوزيد", "جربة حومة السوق", "توزر"].map(c => {
                const isDeleg = Object.values(GOVS).some(list => list.includes(c));
                return <button key={c} onClick={() => { if (isDeleg) { const g = Object.keys(GOVS).find(k => GOVS[k].includes(c)) || ""; pickPlace(g, c); } else { setGov(c); setDeleg(""); setPlaceError("اختار المعتمدية من " + c + " قبل."); } }} className="chip bg-white/10 border border-white/15 px-4 py-2 rounded-full font-extrabold text-[13px]">📍 {c}</button>;
              })}</div>
              <button onClick={() => switchRole("manager")} className="mt-4 w-full bg-white/10 border border-white/15 rounded-2xl px-4 py-3 font-extrabold text-[14px] text-right">🏟️ عندك ملعب؟ سجّلو كمدير ملعب ←</button>
              </div>
            </div>
            <div className="bg-white rounded-[26px] border border-slate-100 shadow-sm overflow-hidden">
              <img src={nightImg} alt="ملعب بالليل مضاء" className="w-full h-[210px] object-cover" />
              <div className="p-5"><h3 className="font-black text-[19px]">ماتش الليلة؟ علاش لا!</h3><p className="text-slate-600 font-bold text-[14px] leading-relaxed mt-1">ملاعب بإضاءة ليلية، فيستيار نظيف، وباركينغ. اختار وقتك وجيب صحابك برك.</p><div className="grid grid-cols-3 gap-2 mt-4 text-center">{[[String(allStadiums.length), "ملعب"], ["4.7", "معدل التقييم"], ["90 د", "مدة المباراة"]].map(([n, l]) => <div key={l} className="bg-emerald-50 rounded-2xl py-3"><div className="font-black text-[18px] text-emerald-700">{n}</div><div className="text-[12px] font-bold text-slate-500">{l}</div></div>)}</div><p className="text-[13px] font-bold text-slate-500 mt-3">المباراة {MATCH_BREAKDOWN}.</p></div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="mt-4">
            <div className="bg-white rounded-[22px] border border-slate-100 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-black text-[15px]">الولاية: {gov || "—"} | المعتمدية: {deleg || "—"} | عدد الملاعب: {filtered.length}</p>
              <button onClick={() => goStep(1)} className="font-extrabold text-[13px] bg-[var(--dark)] text-white px-4 py-2.5 rounded-full">بدل الولاية / المعتمدية</button>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3 mt-4">
              <div><h2 className="text-[24px] font-black">الملاعب المتوفرة</h2><p className="text-slate-500 font-bold text-[14px]">{gov || deleg ? <>في <b className="text-[var(--ink)]">{[deleg, gov].filter(Boolean).join("، ")}</b> — </> : null}كان ملاعب البلاصة اللي اخترتها.</p></div>
            </div>

            {placeEmpty ? (
              <div className="mt-4 bg-white rounded-[24px] border border-slate-100 shadow-sm p-6 sm:p-8 text-center">
                <div className="w-[64px] h-[64px] mx-auto rounded-full bg-emerald-100 grid place-items-center text-[30px]">🏟️</div>
                <h3 className="font-black text-[21px] mt-3">ما فماش ملعب في {emptyPlaceLabel} توا</h3>
                <p className="text-slate-500 font-bold text-[14px] mt-2 leading-relaxed">البلاصة هاذي مازالت تستنى في أول ملعب. سجّل ملعبك توا، وخلي الفرق تلقاك.</p>
                <div className="flex flex-wrap justify-center gap-2 mt-5">
                  <button onClick={() => switchRole("manager")} className="bg-[var(--green)] text-white font-black px-6 py-3.5 rounded-xl">سجل ملعبك ⚽</button>
                  <button onClick={() => goStep(1)} className="border font-extrabold px-6 py-3.5 rounded-xl">بدل الولاية / المعتمدية</button>
                </div>
              </div>
            ) : (
              <>
                {filtered.length === 0 && !placeEmpty && <p className="mt-4 bg-white rounded-2xl p-5 font-bold">ما لقيناش ملعب بالبحث هذا. جرّب كلمة أخرى.</p>}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  {filtered.map(s => (
                      <article key={s.id} className="card-hover bg-white rounded-[24px] overflow-hidden border border-slate-100 shadow-sm flex flex-col">
                        <div className="relative"><img src={s.image} alt={s.name} className="w-full h-[190px] object-cover" /><span className="absolute top-3 right-3 bg-[var(--green)] text-white text-[12px] font-black px-3 py-1.5 rounded-full">📍 {s.deleg}، {s.gov}</span><span className="absolute top-3 left-3 bg-white/95 text-[13px] font-black px-2.5 py-1.5 rounded-full">⭐ {stadiumDisplayRating(s).rating}{stadiumDisplayRating(s).count > 0 ? ` (${stadiumDisplayRating(s).count} تقييم)` : ""}</span>{s.local && <span className="absolute bottom-3 right-3 bg-amber-400 text-amber-950 text-[11px] font-black px-2.5 py-1 rounded-full">جديد ✨</span>}</div>
                        <div className="p-4 flex flex-col flex-1">
                          <div className="flex justify-between items-start gap-2"><h3 className="font-black text-[19px] leading-tight [overflow-wrap:anywhere]">{s.name}</h3><div className="text-left shrink-0"><span className="font-black text-[20px] text-[var(--green)]">{s.price} د</span><span className="block text-[11px] font-bold text-slate-400">/ 90 دقيقة</span></div></div>
                          <p className="text-slate-500 font-bold text-[13px] mt-1">📍 {s.deleg}، {s.gov} • {s.format}{s.phone ? ` • 📞 ${s.phone}` : ""}</p>
                          <p className="text-slate-700 font-bold text-[13px] mt-1">من {s.minPlayers} لـ {s.maxPlayers} لاعب • سوم الفرد يبدا من {formatPerPerson(s.price, s.maxPlayers)} د</p>
                          <div className="flex flex-wrap gap-1.5 mt-3">{s.features.map(f => <span key={f} className="bg-slate-100 text-[11px] font-bold px-2.5 py-1 rounded-full">{f}</span>)}</div>
                          <div className="flex gap-2 mt-4"><button onClick={() => pickStadium(s)} className="flex-1 bg-[var(--dark)] text-white font-black py-3 rounded-xl">مشاهدة ملعب</button><button onClick={() => pickStadium(s)} className="px-4 border font-extrabold rounded-xl">احجز توا</button></div>
                        </div>
                      </article>
                    ))}
                </div>
              </>
            )}
          </section>
        )}

        {step === 3 && selected && (
          <section className="mt-4 grid lg:grid-cols-[1.1fr_.9fr] gap-4 items-start">
            <div className="bg-white rounded-[26px] overflow-hidden border shadow-sm">
              <img src={selected.image} alt={selected.name} className="w-full h-[260px] sm:h-[320px] object-cover" />
              <div className="p-5 sm:p-6"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-[26px] font-black [overflow-wrap:anywhere]">{selected.name}</h2><span className="bg-amber-100 text-amber-900 font-black px-3 py-1.5 rounded-full">⭐ {stadiumDisplayRating(selected).rating} / 5{stadiumDisplayRating(selected).count > 0 ? ` • ${stadiumDisplayRating(selected).count} تقييم من اللاعبين` : ""}</span></div>
                <p className="text-slate-500 font-bold mt-1">📍 {selected.deleg}، {selected.gov} • {selected.format} • {selected.address}{selected.phone ? ` • 📞 ${selected.phone}` : ""}</p>
                <p className="text-slate-700 font-bold leading-relaxed mt-3">{selected.desc}</p>
                <p className="text-slate-700 font-bold mt-2">من {selected.minPlayers} لـ {selected.maxPlayers} لاعب • المباراة {MATCH_BREAKDOWN}.</p>
                <div className="flex flex-wrap gap-2 mt-4">{selected.features.map(f => <span key={f} className="bg-emerald-50 text-emerald-800 font-extrabold text-[13px] px-3 py-1.5 rounded-full">✓ {f}</span>)}</div>
                <div className="bg-slate-50 border rounded-2xl p-4 mt-4"><p className="font-black">📍 وين الملعب؟</p><p className="text-slate-600 font-bold text-[14px] mt-1">{selected.address} — {selected.deleg}، {selected.gov}.</p><p className="text-[13px] text-slate-500 font-bold mt-1">اسأل في الحومة على «{selected.name}» تو يورّيوك البلاصة بالضبط.</p></div>
                <PriceBoxes />
                <PlayersControl />
              </div>
            </div>
            <div className="bg-white rounded-[26px] border shadow-sm p-5">
              <h3 className="font-black text-[19px]">وقتاش تحب تلعب؟</h3><p className="text-slate-500 font-bold text-[13px] mt-1">اختار اليوم والساعة. المباراة ديما {MATCH_LABEL}: {MATCH_BREAKDOWN}.</p>
              <div className="mt-4"><WeekPicker value={date} onPick={setDate} offset={weekOffset} onOffset={setWeekOffset} /></div>
              <div className="grid grid-cols-4 gap-2 mt-3">{SLOTS.map(t => { const booked = isBooked(selected, date, t); const active = slot === t; return <button key={t} disabled={booked} onClick={() => chooseSlot(t)} className={`slot-btn py-3 rounded-xl font-black text-[13px] ${booked ? "bg-slate-100 text-slate-400 line-through" : active ? "bg-[var(--dark)] text-white shadow" : "bg-emerald-50 text-emerald-800 border border-emerald-100"}`}>{t}<span className="block text-[10px] font-bold">{booked ? "محجوز" : active ? "مختار" : "متاح"}</span></button>; })}</div>
              <div className="flex items-center gap-2 text-[12px] font-bold mt-3 flex-wrap"><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-emerald-100 inline-block" /> متاح</span><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-slate-200 inline-block" /> محجوز</span><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-slate-900 inline-block" /> مختار</span></div>
              <PriceBoxes />
              <div className="flex gap-2 mt-4"><button onClick={() => goStep(2)} className="px-4 border font-extrabold rounded-xl py-3.5">← رجوع</button><button onClick={() => { if (isBooked(selected, date, slot)) { setSaveError("هذا الوقت تحجز توا، اختار وقت آخر"); return; } goStep(4); }} className="flex-1 bg-[var(--green)] text-white font-black py-3.5 rounded-xl">كمّل الحجز →</button></div>
            </div>
          </section>
        )}

        {step === 4 && selected && (
          <section className="mt-4 grid lg:grid-cols-[1.2fr_.8fr] gap-4 items-start">
            <form className="bg-white rounded-[26px] border shadow-sm p-5 sm:p-6" onSubmit={e => { e.preventDefault(); confirmBooking(); }}>
              <h2 className="text-[24px] font-black">معلومات الحجز</h2><p className="text-slate-500 font-bold text-[14px]">عمّر هاذم برك، والحجز يتم في دقيقة.</p>
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mt-4"><p className="font-black">مدة المباراة: {MATCH_LABEL}</p><p className="text-[13px] font-bold text-slate-600 mt-1">{MATCH_BREAKDOWN} — شوط أول 40 د + راحة 10 د + شوط ثاني 40 د.</p></div>
              <PriceBoxes />
              <PlayersControl />
              <div className="mt-5"><WeekPicker value={date} onPick={setDate} offset={weekOffset} onOffset={setWeekOffset} /></div>
              <p className="font-black mt-4">اختار الساعة</p>
              <div className="grid grid-cols-4 gap-2 mt-2">{SLOTS.map(t => { const booked = isBooked(selected, date, t); const active = slot === t; return <button key={t} type="button" disabled={booked} onClick={() => chooseSlot(t)} className={`slot-btn py-3 rounded-xl font-black text-[13px] ${booked ? "bg-slate-100 text-slate-400 line-through" : active ? "bg-[var(--dark)] text-white shadow" : "bg-emerald-50 text-emerald-800 border border-emerald-100"}`}>{t}<span className="block text-[10px] font-bold">{booked ? "محجوز" : active ? "مختار" : "متاح"}</span></button>; })}</div>
              <div className="flex items-center gap-2 text-[12px] font-bold mt-3 flex-wrap"><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-emerald-100 inline-block" /> متاح</span><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-slate-200 inline-block" /> محجوز</span><span className="flex gap-1 items-center"><i className="w-3 h-3 rounded bg-slate-900 inline-block" /> مختار</span></div>
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3"><p className="font-black text-[14px] text-amber-900">⭐ بعد الماتش، مدير الملعب باش يقيّمك. حافظ على تقييمك عالي باش الملاعب تقبلك فيسع.</p></div>
              <div className="grid sm:grid-cols-2 gap-4 mt-5">
                <div><label className="label" htmlFor="name">الاسم</label><input id="name" className="field" value={name} onChange={e => setName(e.target.value)} placeholder="مثال: أمين" autoComplete="name" /></div>
                <div><label className="label" htmlFor="phone">رقم الهاتف</label><input id="phone" className="field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="مثال: 55 123 456" inputMode="tel" autoComplete="tel" /></div>
              </div>
              {saveError && <p role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-[14px] font-bold">{saveError}</p>}
              <div className="flex gap-2 mt-5"><button type="button" onClick={() => goStep(3)} className="px-5 border font-extrabold rounded-xl py-4">← رجوع</button><button disabled={saving || playersOutOfRange} className="flex-1 bg-[var(--green)] disabled:opacity-60 text-white font-black text-[17px] py-4 rounded-xl">{saving ? "قاعدين نحجزو..." : "أكد الحجز ✓"}</button></div>
            </form>
            <aside className="bg-[var(--dark)] text-white rounded-[26px] p-5 sticky top-24"><p className="text-emerald-300 font-extrabold text-[13px]">ملخص الحجز</p><div className="flex gap-3 mt-3"><img src={selected.image} alt={selected.name} className="w-[72px] h-[72px] rounded-2xl object-cover" /><div><h3 className="font-black text-[18px] leading-tight [overflow-wrap:anywhere]">{selected.name}</h3><p className="text-slate-300 font-bold text-[13px]">{selected.deleg}، {selected.gov}</p></div></div><dl className="mt-4 space-y-2.5 font-bold text-[14px]">{[["اليوم", formatDate(date)], ["الساعة", slot], ["مدة اللعب", `${MATCH_LABEL} • ${MATCH_BREAKDOWN}`], ["عدد اللاعبين", `${players} لاعب`], ["سوم الفرد", `${perPerson} د`]].map(([k, v]) => <div key={k} className="flex justify-between gap-2 border-b border-white/10 pb-2"><dt className="text-slate-300">{k}</dt><dd className="text-left">{v}</dd></div>)}</dl><div className="flex justify-between items-center mt-4"><span className="font-black">سوم الفريق كامل</span><span className="font-black text-[26px] text-emerald-400">{total} د</span></div><p className="text-[12px] text-slate-400 font-bold mt-2">الخلاص عند صاحب الملعب. ورّيه رقم الحجز برك.</p></aside>
          </section>
        )}

        {step === 5 && lastBooking && (
          <section className="mt-4 max-w-3xl mx-auto">
            <div className="bg-white rounded-[28px] border shadow-sm p-5 sm:p-8 text-center">
              <div className="w-[72px] h-[72px] mx-auto rounded-full bg-emerald-100 grid place-items-center text-[38px]">✓</div>
              <h2 className="text-[28px] sm:text-[34px] font-black mt-3">تم الحجز! مبروك 🎉</h2><p className="text-slate-500 font-bold">ملعبك يستنى فيك. ورّي رقم الحجز لصاحب الملعب.</p>
              <p className="mt-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-4 py-3 text-[14px] font-bold">الوقت هذا تحجز باسمك وما عادش يظهر للناس الأخرى: {lastBooking.stadium} — {formatWeekDay(lastBooking.date)} - {lastBooking.time}</p>
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-right">
                <p className="font-black text-[14px] text-amber-900">⭐ بعد الماتش، مدير الملعب باش يقيّمك. حافظ على تقييمك عالي باش الملاعب تقبلك فيسع.</p>
                <p className="text-[13px] font-bold text-slate-600 mt-1">وصل في وقتو، خلّص في وقتو، واحترم الملعب — هاذم يرفعو تقييمك.</p>
              </div>
              <div className="mt-4 bg-white border rounded-2xl p-4 text-right">
                <p className="font-black text-[15px]">قيّم الملعب: {lastBooking.stadium}</p>
                {stadiumRatingForBooking(String(lastBooking.ref || ""), String(lastBooking.ref || "")) ? (
                  <p className="text-[14px] font-bold text-emerald-800 mt-2">تم تقييم الملعب: {Number((stadiumRatingForBooking(String(lastBooking.ref || ""), String(lastBooking.ref || ""))!.value || {}).stars || 0)} ⭐ — شكراً!</p>
                ) : (
                  <>
                    <div className="flex gap-1 mt-2 justify-start" role="radiogroup" aria-label="قيّم الملعب بالنجوم">
                      {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-label={`${n} نجوم للملعب`} onClick={() => setStadiumStars(n)} className={`text-[32px] leading-none ${n <= stadiumStars ? "text-amber-400" : "text-slate-300"}`}>★</button>)}
                      <span className="font-black self-center mr-1">{stadiumStars} ⭐</span>
                    </div>
                    <label className="label mt-2" htmlFor="confirm-stadium-comment">تعليق على الملعب (اختياري)</label>
                    <input id="confirm-stadium-comment" value={stadiumComment} onChange={e => setStadiumComment(e.target.value)} placeholder="مثال: ملعب نظيف وإضاءة باهية" className="field" />
                    <button disabled={stadiumRatingSaving} onClick={() => submitStadiumRating(lastBooking)} className="mt-3 bg-[var(--green)] disabled:opacity-60 text-white font-extrabold px-5 py-3 rounded-xl">{stadiumRatingSaving ? "قاعدين نحفظو..." : "حفظ تقييم الملعب ✓"}</button>
                  </>
                )}
                {stadiumRatingMsg && <p className="text-[13px] font-bold text-emerald-800 mt-2">{stadiumRatingMsg}</p>}
              </div>
              <div className="grid sm:grid-cols-[1fr_170px] gap-4 mt-6 text-right">
                <div className="bg-slate-50 rounded-2xl p-4"><p className="font-black text-[15px] mb-3">تفاصيل الحجز</p><dl className="space-y-2 font-bold text-[14px]">{[["الملعب", lastBooking.stadium], ["الولاية / المعتمدية", `${lastBooking.deleg}، ${lastBooking.gov}`], ["اليوم", lastBooking.dateLabel], ["الساعة", lastBooking.time], ["عدد اللاعبين", `${lastBooking.players} لاعب`], ["سوم الفرد", `${lastBooking.perPersonLabel || `${formatPerPerson(lastBooking.total, lastBooking.players)} د`}`], ["سوم الفريق كامل", `${lastBooking.total} د`], ["مدة المباراة", `${MATCH_LABEL} • ${MATCH_BREAKDOWN}`]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="text-left">{v}</dd></div>)}</dl></div>
                <div className="bg-[var(--dark)] text-white rounded-2xl p-4 flex flex-col items-center"><div className="qr-grid w-[120px] bg-white p-2 rounded-lg">{qrCells.map((on, i) => <span key={i} className="qr-cell" style={{ background: on ? "#0f172a" : "#fff" }} />)}</div><p className="font-black mt-3 text-[13px] leading-tight">{lastBooking.ref}</p><p className="text-[11px] text-slate-400 font-bold">امسح الرمز عند الملعب</p></div>
              </div>
              <label className="sr-only" htmlFor="booking-ref">رقم الحجز</label><input ref={refInput} id="booking-ref" readOnly value={lastBooking.ref} className="field text-center font-black tracking-wider mt-4" />
              <div className="flex flex-col sm:flex-row gap-2 mt-3"><button onClick={copyRef} className="flex-1 bg-[var(--dark)] text-white font-black py-3.5 rounded-xl">{copied ? "تم النسخ ✓" : "📋 نسخ رقم الحجز"}</button><button onClick={startAgain} className="flex-1 bg-[var(--green)] text-white font-black py-3.5 rounded-xl">احجز ملعب آخر ⚽</button></div>
              <p className="text-[13px] font-bold text-slate-500 mt-3">ورّي رقم الحجز لصاحب الملعب.</p>
            </div>
          </section>
        )}
          </>
        )}

        <section id="my-bookings" className="mt-6 bg-white rounded-[26px] border shadow-sm p-5">
          <div className="flex justify-between items-center gap-3 flex-wrap"><div><h2 className="text-[21px] font-black">حجوزاتي</h2><p className="text-slate-500 font-bold text-[13px]">الحجوزات المحفوظة تظهر هنا حتى بعد ما تعاود تحل الموقع.</p></div><button onClick={() => setShowAllBookings(v => !v)} className="font-extrabold text-[13px] border px-4 py-2 rounded-full">{showAllBookings ? "اخفي القايمة" : "ورّي الكل"}</button></div>
          {ratingsError && <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-[14px] font-bold">{ratingsError}</p>}
          {bookings.length > 0 && (
            <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-black text-[16px]">تقييمك: {myRatingInfo.avg !== null ? `${myRatingInfo.avg.toFixed(1)} ⭐ (${myRatingInfo.count} تقييم)` : "ما عندكش تقييم توا"} - <span className={`inline-block text-[12px] font-black px-3 py-1 rounded-full border ${myBadge.cls}`}>{myBadge.label}</span></p>
                <p className="text-[13px] font-bold text-slate-600">{myBookingsCount} حجز • {myRatingInfo.count} تقييم</p>
              </div>
              <p className="text-[13px] font-bold text-slate-600 mt-1">اللاعب: {myBookerLabel ? `${myBookerLabel.name}${myBookerLabel.phone ? ` • ${myBookerLabel.phone}` : ""}` : "—"} — بعد الماتش، مدير الملعب باش يقيّمك. حافظ على تقييمك عالي باش الملاعب تقبلك فيسع.</p>
              {distinctBookers.length > 1 && (
                <div className="mt-3"><label className="label" htmlFor="my-booker">شوف تقييم لاعب آخر من القايمة</label><select id="my-booker" className="field" value={effectiveMyKey} onChange={e => setMyBookerKey(e.target.value)}>{distinctBookers.map(d => <option key={d.key} value={d.key}>{d.name}{d.phone ? ` — ${d.phone}` : ""} ({d.count} حجز)</option>)}</select></div>
              )}
              {myRatingInfo.count > 0 && (
                <div className="mt-3 space-y-1.5">{myRatingInfo.ratings.slice(0, 3).map((r: any, i: number) => <p key={i} className="text-[13px] font-bold bg-white rounded-xl px-3 py-2 border border-emerald-100">⭐ {Number(r.stars || 0)} — {r.stadium || ""}{Array.isArray(r.tags) && r.tags.length ? ` • ${r.tags.join(" • ")}` : ""}{r.comment ? ` • «${r.comment}»` : ""}</p>)}</div>
              )}
            </div>
          )}
          {bookings.length === 0 ? <p className="mt-4 bg-slate-50 rounded-xl p-4 font-bold text-slate-500">ما عندك حتى حجز توا. اختار ملعب وابدأ!</p> : (
            <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{(showAllBookings ? bookings : bookings.slice(0, 3)).map(b => { const v = b.value || {}; const pr = ratingForBooking(b.id, String(v.ref || "")); const sr = stadiumRatingForBooking(b.id, String(v.ref || "")); const dec2 = decisionForBooking(b.id); return <article key={b.id} className="border rounded-2xl p-4 bg-emerald-50/50"><div className="flex justify-between gap-2"><h3 className="font-black [overflow-wrap:anywhere]">{v.stadium || "ملعب"}</h3><span className="bg-[var(--green)] text-white text-[11px] font-black px-2 py-1 rounded-full h-fit">{v.ref}</span></div><p className="text-slate-600 font-bold text-[13px] mt-1">📍 {v.deleg}، {v.gov} • {v.dateLabel} • {v.time}</p><p className="font-black mt-2">{v.total} د • {v.durationLabel || `${v.duration} ساعة`} • {v.players} لاعب</p><p className="text-[13px] font-bold text-slate-600">سوم الفرد: {v.perPersonLabel || `${formatPerPerson(Number(v.total || 0), Number(v.players || 10))} د`} • سوم الفريق كامل: {v.total} د</p><p className="text-[12px] font-bold text-slate-500 mt-1">باسم: {v.name}</p><p className="text-[13px] font-extrabold mt-2">الحالة: {pr ? "تم التقييم ✓" : dec2 ? ((dec2.value || {}).decision === "accepted" ? "مقبول ✓" : "مرفوض ❌") : "في انتظار التقييم ⏳"}</p>{pr && <div className="mt-1 bg-white border border-emerald-100 rounded-xl p-2"><p className="text-[13px] font-black text-emerald-800">تقييم المدير ليك: {Number((pr.value || {}).stars || 0)} ⭐</p>{Array.isArray((pr.value || {}).tags) && (pr.value || {}).tags.length > 0 && <p className="text-[12px] font-bold text-slate-600">{((pr.value || {}).tags as string[]).join(" • ")}</p>}{(pr.value || {}).comment && <p className="text-[13px] font-bold text-slate-700 [overflow-wrap:anywhere]">«{(pr.value || {}).comment}»</p>}</div>}{sr ? <p className="text-[13px] font-bold mt-2">قيّمت الملعب: {Number((sr.value || {}).stars || 0)} ⭐{(sr.value || {}).comment ? ` • «${(sr.value || {}).comment}»` : ""}</p> : <div className="mt-2">{stadiumRatingFor === b.id ? <div className="bg-white border rounded-xl p-2"><p className="font-black text-[13px]">قيّم الملعب</p><div className="flex gap-1 mt-1">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-label={`${n} نجوم للملعب`} onClick={() => setStadiumStars(n)} className={`text-[24px] leading-none ${n <= stadiumStars ? "text-amber-400" : "text-slate-300"}`}>★</button>)}</div><input value={stadiumComment} onChange={e => setStadiumComment(e.target.value)} placeholder="تعليق اختياري على الملعب" className="field mt-2 !py-2 text-[13px]" /><div className="flex gap-1.5 mt-2"><button disabled={stadiumRatingSaving} onClick={() => submitStadiumRating(b)} className="bg-[var(--green)] disabled:opacity-60 text-white text-[12px] font-extrabold px-3 py-2 rounded-full">{stadiumRatingSaving ? "قاعدين..." : "حفظ تقييم الملعب ✓"}</button><button onClick={() => setStadiumRatingFor("")} className="border text-[12px] font-extrabold px-3 py-2 rounded-full">إلغاء</button></div></div> : <button onClick={() => { setStadiumRatingFor(b.id); setStadiumStars(5); setStadiumComment(""); }} className="text-[12px] font-extrabold bg-white border px-3 py-1.5 rounded-full">⭐ قيّم الملعب</button>}</div>}</article>; })}</div>
          {stadiumRatingMsg && <p className="mt-3 text-[13px] font-bold text-emerald-800">{stadiumRatingMsg}</p>}
          </>)}

        </section>
      </main>

      <footer className="bg-[var(--dark)] text-white mt-2">
        <div className="max-w-6xl mx-auto px-4 py-8 grid sm:grid-cols-3 gap-6">
          <div><p className="font-black text-[20px]">⚽ ملعبي</p><p className="text-slate-300 font-bold text-[13px] leading-relaxed mt-2">أسهل طريقة باش تحجز ملعب في تونس. اختار، احجز، والعب.</p></div>
          <div><p className="font-black">روابط سريعة</p><div className="flex flex-col gap-1 mt-2 font-bold text-[13px] text-slate-300"><button className="text-right" onClick={() => { switchRole("player"); goStep(1); }}>اختار البلاصة</button><button className="text-right" onClick={() => { switchRole("player"); goStep(2); }}>شوف الملاعب</button><button className="text-right" onClick={() => switchRole("manager")}>لوحة مدير الملعب</button><button className="text-right" onClick={() => document.getElementById("my-bookings")?.scrollIntoView({ behavior: "smooth" })}>حجوزاتي</button></div></div>
          <div><p className="font-black">نصيحة صغيرة</p><p className="text-slate-300 font-bold text-[13px] leading-relaxed mt-2">جيب معاك دبش الرياضة والماء، ووصّل بكري 10 دقايق قبل الماتش.</p></div>
        </div>
        <p className="text-center text-slate-400 text-[12px] font-bold pb-5">© 2026 ملعبي — معمول بحب للكورة في تونس ⚽</p>
      </footer>
    </div>
  );
}
