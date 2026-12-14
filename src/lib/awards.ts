import type { GroupSummary, MemberStats } from "./stats";

export type CandyColorKey =
  | "mint"
  | "butter"
  | "sky"
  | "peach"
  | "lilac"
  | "coralSoft";

export const CANDY_ROTATION: CandyColorKey[] = [
  "mint",
  "butter",
  "sky",
  "peach",
  "lilac",
  "coralSoft",
];

export const CANDY_FILLS: Record<CandyColorKey, string> = {
  mint: "#B9F0D6",
  butter: "#FFD166",
  sky: "#8ED8FF",
  peach: "#FFB59E",
  lilac: "#C9B8FF",
  coralSoft: "#FF9E8A",
};

export type GenderGuess = "male" | "female" | "neutral";

export interface AwardCard {
  id: string;
  emoji: string;
  titleEn: string;
  titleBn: string;
  funnyLineBn: string;
  neutralTitleEn: string;
  neutralTitleBn: string;
  neutralFunnyLineBn: string;
  winner: string;
  value: string;
  colorKey: CandyColorKey;
  bgColor: string;
}

interface GenderedText {
  male?: string[];
  female?: string[];
  neutral: string[];
}

interface AwardCategoryDef {
  id: string;
  emoji: string;
  colorKey: CandyColorKey;
  minRequired: number;
  isGhost?: boolean;
  isFastest?: boolean;
  getMetric: (m: MemberStats) => number;
  formatValue: (m: MemberStats) => string;
  titleEn: GenderedText;
  titleBn: GenderedText;
  lines: (m: MemberStats) => GenderedText;
}

const MALE_NAMES = new Set([
  "rafi", "nabil", "sajid", "rahim", "karim", "sakib", "shakib", "rakib", "fahim",
  "tariq", "mahfuz", "mehedi", "imran", "ashik", "jubayer", "riad", "sabbir", "tamim",
  "shuvo", "joy", "akash", "nadim", "kamrul", "farhan", "adnan", "zahid", "sohag",
  "sumon", "mamun", "emon", "nahid", "saiful", "ashraf", "habib", "sohel", "masud",
  "rony", "sunny", "tonmoy", "bishal", "araf", "saif", "omar", "rayhan", "redwan",
  "siam", "parvez", "tanvir", "arif", "ariful", "hasan", "rasel", "rubel", "alamin",
  "asif", "faisal", "faysal", "mahmud", "nasir", "rashed", "shamim", "shahin", "tuhin",
  "zahangir", "jahid", "kawsar", "mizan", "naim", "nazmul", "polash", "razu", "ripon",
  "sajib", "salman", "shafiq", "shaon", "sajib", "tarek", "wasim", "yasin", "zayed",
  "abir", "afif", "ahnaf", "akib", "alif", "amin", "anis", "anwar", "arman", "ayon",
  "azim", "babu", "badhon", "bappy", "dipu", "ehsan", "faruk", "forhad", "galib",
  "halim", "hamid", "hossain", "hridoy", "iqbal", "ismail", "jisan", "kader", "kamal",
  "khalid", "liton", "mahadi", "mahin", "manik", "maruf", "mashrafi", "miraz", "mithun",
  "momin", "monir", "morshed", "mostafa", "munna", "mushfiq", "nayeem", "nihal", "niloy",
  "nirjon", "noel", "nur", "obaidul", "osman", "palash", "partha", "piash", "pranto",
  "protik", "rahat", "raihan", "rajib", "raju", "rana", "ratul", "reza", "rifat",
  "robin", "rohit", "sadek", "sadiq", "sagar", "saikat", "sajjad", "sami", "samir",
  "santo", "sarwar", "sayem", "shafi", "shahadat", "shahriar", "shajib", "shanto",
  "sharif", "shawon", "shihab", "shojib", "shohel", "sohan", "sojib", "sujon", "suman",
  "tafsir", "tahmid", "tajul", "tanmoy", "tawhid", "towhid", "tusher", "yeasin", "zaman",
  "john", "alex", "david", "sam", "daniel", "michael", "kevin", "ryan", "adam",
]);

const FEMALE_NAMES = new Set([
  "tania", "mitu", "farah", "nusrat", "sadia", "tasnim", "sumaiya", "farhana", "ayesha",
  "aisha", "lamia", "mim", "nabila", "fabiha", "samira", "maliha", "tamanna", "raisa",
  "raisah", "mehjabin", "sabina", "sharmin", "shirin", "rubina", "nasrin", "mou", "momo",
  "bristi", "arpita", "ananya", "priya", "puja", "sraboni", "munia", "tisha", "trisha",
  "fariha", "zara", "sara", "sarah", "emma", "sophia", "maya", "nafisa", "humaira",
  "anika", "sabiha", "proma", "orna", "ishrat", "jannat", "maisha", "tanzina", "nishat",
  "fatema", "fatima", "afroza", "khadija", "rokeya", "afsana", "afifa", "akhi", "alisha",
  "amena", "amina", "anjuman", "asha", "asma", "atika", "aysha", "bithi", "bushra",
  "chandni", "dipa", "esha", "farida", "faria", "farzana", "ferdousi", "halima", "hasina",
  "helena", "hira", "ifrat", "israt", "jahan", "jannatul", "jerin", "jui", "jhumur",
  "kajal", "kakoli", "kamrun", "kaniz", "karima", "keya", "khushi", "laboni", "laila",
  "liza", "lubna", "mahfuza", "mahi", "mahmuda", "marufa", "masuma", "meher", "mehek",
  "mily", "mohona", "monira", "moriyom", "moushumi", "muniya", "munni", "nadia", "naima",
  "nargis", "nasima", "nazia", "naznin", "neela", "nipa", "nishi", "nova", "nupur",
  "oyshee", "panna", "papia", "parvin", "piya", "poly", "popy", "pori", "preeti",
  "purnima", "rabeya", "rafia", "rahima", "raka", "rakhi", "rani", "rashida", "ratna",
  "rebeka", "resma", "reshma", "ripa", "rita", "riya", "roksana", "roma", "rony-apu",
  "rozina", "ruba", "rukhsana", "ruma", "rumana", "runa", "sabnur", "sadaf", "safia",
  "saima", "sajeda", "salma", "samia", "sana", "sanjida", "sapna", "sayma", "shabnam",
  "shahnaz", "shaila", "shamima", "shanta", "sharifa", "sharmeen", "sheuly", "shila",
  "shilpi", "shimu", "shorna", "simi", "sinthia", "smriti", "sohana", "sonia", "sonali",
  "suborna", "suhana", "sultana", "sumi", "suraiya", "swarna", "tabassum", "tahmina",
  "tanjila", "tanha", "tanzila", "taslima", "tasnia", "toma", "tumpa", "ummay", "yasmin",
  "zakia", "zarin", "zinat",
]);

export function detectMemberGender(name: string): GenderGuess {
  const cleaned = name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s.]/gu, " ")
    .trim();
  if (!cleaned) return "neutral";

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "neutral";

  if (tokens.some((t) => /^(md\.?|mr\.?|vai|bhai|bro)$/.test(t))) return "male";
  if (tokens.some((t) => /^(ms\.?|mrs\.?|miss|apu|apa|sis)$/.test(t))) return "female";

  for (const token of tokens) {
    const bare = token.replace(/\./g, "");
    if (FEMALE_NAMES.has(bare)) return "female";
    if (MALE_NAMES.has(bare)) return "male";
  }

  for (const token of tokens) {
    if (/(?:unnessa|begum|akter|akhtar|khatun|parvin|parveen|sultana|yasmin|jahan)$/.test(token)) {
      return "female";
    }
  }

  return "neutral";
}

function formatSeconds(seconds: number): string {
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s median`;
  const mins = Math.floor(rounded / 60);
  const rem = rounded % 60;
  return rem > 0 ? `${mins}m ${rem}s median` : `${mins}m median`;
}

function pickFromPool(
  pool: GenderedText,
  gender: GenderGuess,
  pickIndex: number
): string {
  const options =
    gender === "male" && pool.male?.length
      ? pool.male
      : gender === "female" && pool.female?.length
        ? pool.female
        : pool.neutral;
  const idx = Math.abs(pickIndex) % options.length;
  return options[idx];
}

const AWARD_CATEGORIES: AwardCategoryDef[] = [
  {
    id: "message-king",
    emoji: "💬",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.messageCount,
    formatValue: (m) => `${m.messageCount} messages`,
    titleEn: {
      male: ["Chat Boss", "Adda Legend", "Message Titan"],
      female: ["Chat Star", "Adda Diva", "Message Magnet"],
      neutral: ["Chat Champion", "Adda Heartbeat", "Message Maestro"],
    },
    titleBn: {
      male: ["গ্রুপের আসল প্রাণ", "আড্ডার সম্রাট", "মেসেজ বস", "চ্যাটবক্সের নায়ক"],
      female: ["গ্রুপের আসল প্রাণ", "আড্ডার রানি", "চ্যাটের মধ্যমণি", "মেসেজ কুইন"],
      neutral: ["গ্রুপের আসল প্রাণ", "চ্যাট চ্যাম্পিয়ন", "আড্ডার মধ্যমণি", "ননস্টপ আড্ডাবাজ"],
    },
    lines: (m) => ({
      male: [
        "গ্রুপের আসল প্রাণ—একদিন না লিখলে সবাই খোঁজ করে!",
        `একাই ${m.messageCount}টি মেসেজ! ফোন মনে হয় হাতের সাথেই ফেবিকল দিয়ে লাগানো!`,
        `${m.activeDays} দিন ধরে গ্রুপের আড্ডা জমিয়ে রেখেছে—নীরব থাকলে গ্রুপই ফাঁকা লাগে!`,
        "সকাল-দুপুর-রাত, গ্রুপের নোটিফিকেশন মানেই ভাইয়ের নাম সবার আগে!",
        "গ্রুপে চ্যাট থামার আগেই নতুন টপিক এনে আড্ডা চাঙ্গা করে তোলে!",
      ],
      female: [
        "গ্রুপের আসল প্রাণ—একদিন না লিখলে সবাই খোঁজ করে!",
        `একাই ${m.messageCount}টি মেসেজ! গ্রুপের আড্ডা ওনাকে ছাড়া জমেই না!`,
        `${m.activeDays} দিন ধরে চ্যাটবক্সে প্রাণ ধরে রেখেছে—সবার প্রিয় আড্ডার সঙ্গী!`,
        "সকাল থেকে রাত, গ্রুপের সবচেয়ে অ্যাক্টিভ আর প্রাণবন্ত মানুষ!",
        "একটাও আড্ডা মিস নেই—গ্রুপের প্রতিটি গল্পে ওনার উপস্থিতি পাকা!",
      ],
      neutral: [
        "গ্রুপের আসল প্রাণ—একদিন না লিখলে সবাই খোঁজ করে!",
        `একাই ${m.messageCount}টি মেসেজ! কিবোর্ড মনে হয় সারাক্ষণ গরম থাকে!`,
        `${m.activeDays} দিন ধরে গ্রুপের বাতাস গরম রেখেছে—নীরব থাকলে গ্রুপই সুনসান!`,
        "কথা বলার স্পিড দেখে মনে হয় টাইপিংয়ে ওয়ার্ল্ড রেকর্ড গড়বে!",
        "গ্রুপের সাইলেন্ট মোড কাজই করে না, কারণ চ্যাটবক্সে সবসময় হাজিরা!",
      ],
    }),
  },
  {
    id: "night-owl",
    emoji: "🌙",
    colorKey: "lilac",
    minRequired: 0,
    getMetric: (m) => m.nightCount,
    formatValue: (m) => `${m.nightCount} night msgs`,
    titleEn: {
      male: ["Midnight Legend", "Night Owl", "3 AM Captain"],
      female: ["Midnight Star", "Night Owl", "Moonlight Chatter"],
      neutral: ["Night Owl", "Midnight Crew", "After-Hours Pro"],
    },
    titleBn: {
      male: ["রাতজাগা পেঁচা", "রাত ২টার যাত্রী", "নিশাচর আড্ডাবাজ", "রাতের ক্যাপ্টেন"],
      female: ["রাতজাগা পেঁচা", "মিডনাইট কুইন", "রাতের তারা", "নিশাচর আড্ডাবাজ"],
      neutral: ["রাতজাগা পেঁচা", "মিডনাইট লেজেন্ড", "ঘুম-বিরোধী দল", "নিশাচর বন্ধু"],
    },
    lines: (m) => ({
      neutral: [
        "রাত ১২টার পর সবার ঘুম, আর ওনার তখনই আসল আড্ডা শুরু!",
        `ভোরের আগে ${m.nightCount}টি রাতজাগা মেসেজ—ঘুম কি ওনার ডিকশনারিতে নেই?`,
        "চাঁদ-তারা সাক্ষী—সবাই বালিশে, আর ইনি চ্যাটবক্সে পাহারায়!",
        "রাত ২টার সময়ও এমন অ্যাক্টিভ, যেন দিনমাত্র শুরু হলো!",
        "মাঝরাতে গ্রুপ খুললেই ওনার সবুজ বাতি জ্বলতে দেখা যায়!",
      ],
    }),
  },
  {
    id: "meme-king",
    emoji: "🎭",
    colorKey: "coralSoft",
    minRequired: 0,
    getMetric: (m) => m.mediaCount,
    formatValue: (m) => `${m.mediaCount} media`,
    titleEn: {
      male: ["Meme Maestro", "Media Supplier", "Viral Dealer"],
      female: ["Meme Diva", "Media Magician", "Viral Curator"],
      neutral: ["Meme Maestro", "Media Supplier", "Viral Vault"],
    },
    titleBn: {
      male: ["মিম সম্রাট", "মিম ওস্তাদ", "ভাইরাল সাপ্লায়ার", "মিডিয়া গুরু"],
      female: ["মিম কুইন", "মিম আর্টিস্ট", "ভাইরাল সাপ্লায়ার", "মিডিয়া ম্যাজিশিয়ান"],
      neutral: ["মিম কারিগর", "মিডিয়া মায়েস্ত্রো", "ভাইরাল সাপ্লায়ার", "মিম সুপারস্টার"],
    },
    lines: (m) => ({
      neutral: [
        "কথায় কাজ হয় না, মিডিয়া আর মিমেই পুরো অনুভূতি!",
        `একাই ${m.mediaCount}টা মিডিয়া ফাইল! ফোনের গ্যালারি বোধহয় মিমের গুদাম!`,
        "সঠিক সময়ে সঠিক মিম ছুঁড়ে দেওয়ার নিখুঁত ট্যালেন্ট!",
        "বড় কথার দরকার নেই—একটা মিম দিয়েই পুরো আড্ডা জমিয়ে দেয়!",
        "গ্রুপের অফিসিয়াল বিনোদন ডিপার্টমেন্ট একাই সামলে নিচ্ছে!",
      ],
    }),
  },
  {
    id: "ghost-member",
    emoji: "👻",
    colorKey: "sky",
    minRequired: 0,
    isGhost: true,
    getMetric: (m) => m.messageCount,
    formatValue: (m) => `${m.messageCount} messages`,
    titleEn: {
      neutral: ["Ghost Member", "Silent Ninja", "Mystery Guest"],
    },
    titleBn: {
      neutral: ["গায়েব মেম্বার", "সাইলেন্ট নিনজা", "রহস্যময় অতিথি", "অদৃশ্য দর্শক"],
    },
    lines: (m) => ({
      neutral: [
        "সবাই ভাবে গ্রুপ থেকে বের হয়ে গেছে, হঠাৎ একদিন হাই দেয়!",
        `মাত্র ${m.messageCount}টি মেসেজ—পপকর্ন হাতে নীরবে সবার গল্প পড়ে!`,
        "গ্রুপের সিআইডি এজেন্ট: সব খবর জানে, কিন্তু নিজে কিছুই বলে না!",
        "চ্যাট লিস্টে নাম আছে, কিন্তু দেখা মেলে ঈদের চাঁদের মতো!",
        "কথা কম বলা শিল্প হলে ইনি নিঃসন্দেহে গ্র্যান্ডমাস্টার!",
      ],
    }),
  },
  {
    id: "essay-writer",
    emoji: "📝",
    colorKey: "peach",
    minRequired: 0,
    getMetric: (m) => m.longestMessage,
    formatValue: (m) => `${m.longestMessage} chars`,
    titleEn: {
      neutral: ["Essay Writer", "Paragraph Pro", "Novel Author"],
    },
    titleBn: {
      neutral: ["রচনা লেখক", "প্যারাগ্রাফ প্রো", "গল্পকার", "লং মেসেজ বস"],
    },
    lines: (m) => ({
      neutral: [
        "একটা মেসেজেই পুরো রচনা—পড়তে গেলে স্ক্রল করতে হয়!",
        `${m.longestMessage} অক্ষরের এক মেসেজ! ‘Read more’ বাটনও হাঁপিয়ে ওঠে!`,
        "দুই লাইনে যেটা বলা যায়, সেটা ১০ প্যারায় বুঝিয়ে তবেই শান্তি!",
        "বই না লিখে হোয়াটসঅ্যাপেই পুরো উপন্যাস নামিয়ে ফেলেছে!",
        "ওনার একটা মেসেজ পড়া শেষ করতে করতে চা ঠান্ডা হয়ে যায়!",
      ],
    }),
  },
  {
    id: "question-master",
    emoji: "❓",
    colorKey: "butter",
    minRequired: 0,
    getMetric: (m) => m.questionCount,
    formatValue: (m) => `${m.questionCount} questions`,
    titleEn: {
      neutral: ["Question Master", "Curiosity Engine", "Chief Detective"],
    },
    titleBn: {
      male: ["প্রশ্নব্যাংক", "কেন-কবে গুরু", "ইন্টারভিউয়ার", "ডিটেকটিভ ভাই"],
      female: ["প্রশ্নব্যাংক", "কেন-কবে আপু", "ইন্টারভিউয়ার", "ডিটেকটিভ স্টার"],
      neutral: ["প্রশ্নব্যাংক", "কৌতূহলের ভান্ডার", "ইন্টারভিউয়ার", "সন্দেহ-বিশেষজ্ঞ"],
    },
    lines: (m) => ({
      neutral: [
        "কেন, কবে, কোথায়—একাই পুরো গ্রুপের ইন্টারভিউ নিয়ে নেয়!",
        `${m.questionCount}টা প্রশ্ন! মনে হয় গ্রুপে প্রাইভেট কুইজ শো চলছে!`,
        "উত্তর দেওয়ার আগেই পরের তিনটা প্রশ্ন রেডি হয়ে থাকে!",
        "প্রতিটি কথার শেষে একটা প্রশ্নবোধক চিহ্ন না দিলে মন ভরে না!",
        "গ্রুপের গুগল সার্চ ইঞ্জিন—সবকিছুর উত্তর সবার আগে জানতে চায়!",
      ],
    }),
  },
  {
    id: "laugh-machine",
    emoji: "🤣",
    colorKey: "coralSoft",
    minRequired: 0,
    getMetric: (m) => m.laughCount,
    formatValue: (m) => `${m.laughCount} laughs`,
    titleEn: {
      neutral: ["Laugh Machine", "Vibe Booster", "Joy Factory"],
    },
    titleBn: {
      neutral: ["হাসির মেশিন", "পজিটিভ ভাইব বস", "আনন্দের কারখানা", "হাহা স্পেশালিস্ট"],
    },
    lines: (m) => ({
      neutral: [
        "কথা কম, হাসি বেশি—চ্যাটবক্সে সবসময় পজিটিভ ভাইব!",
        `${m.laughCount} বার হাসি! জোক ভালো হোক বা পচা, হাসি থামবে না!`,
        "পুরো গ্রুপের মেজাজ ভালো রাখার দায়িত্ব একা কাঁধে তুলে নিয়েছে!",
        "মনে হয় ফোনে ‘haha’ আর ‘😂’ আলাদা শর্টকাট কি হিসেবে সেট করা!",
        "যেকোনো সিরিয়াস কথার মাঝেও হাসির ফোয়ারা ছোটাতে ওস্তাদ!",
      ],
    }),
  },
  {
    id: "link-sharer",
    emoji: "🔗",
    colorKey: "sky",
    minRequired: 0,
    getMetric: (m) => m.linkCount,
    formatValue: (m) => `${m.linkCount} links`,
    titleEn: {
      neutral: ["Link Sharer", "News Radar", "Feed Curator"],
    },
    titleBn: {
      neutral: ["লিংক সাপ্লায়ার", "নিউজ রাডার", "ইন্টারনেট গাইড", "লিংক এক্সপ্রেস"],
    },
    lines: (m) => ({
      neutral: [
        "ভিডিও, নিউজ আর আর্টিকেল—গ্রুপের অফিসিয়াল লিংক সাপ্লায়ার!",
        `${m.linkCount}টা লিংক! ইন্টারনেটের অর্ধেক ট্রাফিক তো এই গ্রুপ থেকেই যায়!`,
        "কোনো কিছু ভাইরাল হওয়ার ৫ মিনিটের মধ্যেই লিংক হাজির!",
        "খবর দেখার জন্য টিভি লাগে না, ওনার লিংক ফলো করলেই চলে!",
        "নিজের ব্রাউজারের সব ট্যাব এনে গ্রুপে ঢেলে দেয়!",
      ],
    }),
  },
  {
    id: "early-bird",
    emoji: "🌅",
    colorKey: "butter",
    minRequired: 0,
    getMetric: (m) => m.earlyBirdCount,
    formatValue: (m) => `${m.earlyBirdCount} morning msgs`,
    titleEn: {
      neutral: ["Early Bird", "Sunrise Captain", "Morning Alarm"],
    },
    titleBn: {
      neutral: ["ভোরের পাখি", "সকালের অ্যালার্ম", "সূর্যোদয় স্পেশাল", "মর্নিং চ্যাম্প"],
    },
    lines: (m) => ({
      neutral: [
        "ভোরবেলা সবার আগে উঠে গ্রুপে সকালের হাজিরা দেয়!",
        `ভোর ৫টা-৮টার মধ্যে ${m.earlyBirdCount}টা মেসেজ—পাখিরাও ওনার আগে ওঠে না!`,
        "বাকিরা যখন অ্যালার্ম স্নুজ করে, ইনি তখন গুড মর্নিং লিখে বসে আছে!",
        "রাতজাগা বন্ধুদের ঘুম পাড়িয়ে নিজেই দিনের শিফট শুরু করে!",
      ],
    }),
  },
  {
    id: "fastest-replier",
    emoji: "⚡",
    colorKey: "sky",
    minRequired: 0,
    isFastest: true,
    getMetric: (m) => (m.medianReplySeconds !== null ? m.fastReplyCount + 2 : 0),
    formatValue: (m) => formatSeconds(m.medianReplySeconds ?? 0),
    titleEn: {
      neutral: ["Fastest Replier", "Lightning Fingers", "Instant Echo"],
    },
    titleBn: {
      neutral: ["বিদ্যুৎ রিপ্লায়ার", "রকেট টাইপিস্ট", "ইনস্ট্যান্ট রিপ্লাই", "লাইটনিং স্পিড"],
    },
    lines: (m) => ({
      neutral: [
        "মেসেজ সেন্ড করার আগেই মনে হয় টাইপিং শুরু করে দেয়!",
        `গড়ে মাত্র ${Math.round(m.medianReplySeconds ?? 0)} সেকেন্ডে উত্তর—বটের চেয়েও ফাস্ট!`,
        "পিন ড্রপ সাইলেন্সের আগেই রিপ্লাই এসে হাজির!",
        "নোটিফিকেশন বাজতে না বাজতেই উত্তর রেডি—হাত নাকি মিসাইল!",
      ],
    }),
  },
  {
    id: "conversation-starter",
    emoji: "🗣️",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.conversationStarterCount,
    formatValue: (m) => `${m.conversationStarterCount} restarts`,
    titleEn: {
      neutral: ["Conversation Starter", "Ice Breaker", "Adda Igniter"],
    },
    titleBn: {
      neutral: ["আড্ডার স্টার্টার", "আইস ব্রেকার", "নীরবতা ভাঙার কারিগর", "টপিক মাস্টার"],
    },
    lines: (m) => ({
      neutral: [
        "নীরব গ্রুপে প্রাণ ফেরানোর কাজটা একা হাতেই সামলায়!",
        `${m.conversationStarterCount} বার ঝিমিয়ে পড়া গ্রুপে আবার আগুন জ্বালিয়েছে!`,
        "ঘণ্টার পর ঘণ্টা চুপচাপ থাকলে ওনার এক মেসেজেই আবার আড্ডা শুরু!",
        "মৃত প্রায় গ্রুপকে বারবার সিপিআর দিয়ে বাঁচিয়ে রাখে!",
      ],
    }),
  },
  {
    id: "last-word",
    emoji: "🏁",
    colorKey: "lilac",
    minRequired: 0,
    getMetric: (m) => m.lastWordCount,
    formatValue: (m) => `${m.lastWordCount} days`,
    titleEn: {
      neutral: ["Last Word", "Closing Bell", "Night Watch"],
    },
    titleBn: {
      neutral: ["শেষ কথা", "ক্লোজিং বেল", "দিনের সমাপ্তি", "শেষ প্রহরী"],
    },
    lines: (m) => ({
      neutral: [
        "দিনের শেষ মেসেজটা না দিয়ে যেন শান্তিই মেলে না!",
        `${m.lastWordCount} দিন গ্রুপের লাইট নিভিয়ে তবেই ঘুমাতে গেছে!`,
        "আড্ডার শেষ কথাটা সবসময় ওনারই—ফাইনাল সিল মেরে দিন শেষ করে!",
        "সবাই বিদায় নিলেও গেটে তালা মারার কাজটা ওনার!",
      ],
    }),
  },
  {
    id: "emoji-pagol",
    emoji: "😍",
    colorKey: "peach",
    minRequired: 0,
    getMetric: (m) => m.emojiCount,
    formatValue: (m) => `${m.emojiCount} emojis`,
    titleEn: {
      neutral: ["Emoji Artist", "Sticker Soul", "Expression Pro"],
    },
    titleBn: {
      neutral: ["ইমোজি পাগল", "ইমোজি আর্টিস্ট", "রঙিন মেসেজার", "ভাবের সমুদ্র"],
    },
    lines: (m) => ({
      neutral: [
        "শব্দের চেয়ে ইমোজিই বেশি—চেহারার সব ভাব চ্যাটেই!",
        `${m.emojiCount}টা ইমোজি! কিবোর্ডের লেটারের চেয়ে ইমোজি বাটনটাই বেশি ক্ষয় হয়েছে!`,
        "একটা লাইনে পাঁচটা ইমোজি না দিলে কথাটা অসম্পূর্ণ লাগে!",
        "মুখের এক্সপ্রেশন দেখাতে ভিডিও কল লাগে না—ইমোজিই যথেষ্ট!",
      ],
    }),
  },
  {
    id: "double-texter",
    emoji: "💬",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.doubleTextCount,
    formatValue: (m) => `${m.doubleTextCount} bursts`,
    titleEn: {
      neutral: ["Double Texter", "Rapid Fire", "Burst Sender"],
    },
    titleBn: {
      neutral: ["টানা মেসেজার", "র‍্যাপিড ফায়ার", "একটানা টাইপিস্ট", "মেসেজ ঝড়"],
    },
    lines: (m) => ({
      neutral: [
        "একটা মেসেজে মন ভরে না, পরপর ঝড়ের মতো টেক্সট!",
        `${m.doubleTextCount} বার ব্যাক-টু-ব্যাক মেসেজ বর্ষণ! ফোন ভাইব্রেট করতে করতে ক্লান্ত!`,
        "এক বাক্যকে পাঁচটা আলাদা মেসেজে ভেঙে না পাঠালে শান্তি নেই!",
        "মাথায় একসাথে ১০টা কথা এলে ১০টাই আলাদা সেন্ড বাটনে যায়!",
      ],
    }),
  },
  {
    id: "hmm-ok-master",
    emoji: "😐",
    colorKey: "sky",
    minRequired: 0,
    getMetric: (m) => m.oneWordCount,
    formatValue: (m) => `${m.oneWordCount} short replies`,
    titleEn: {
      neutral: ["Hmm/Ok Master", "One-Word Pro", "Minimalist"],
    },
    titleBn: {
      neutral: ["হুম/ওকে মাস্টার", "এক-শব্দের কবি", "মিনিমালিস্ট", "সংক্ষিপ্ত গুরু"],
    },
    lines: (m) => ({
      neutral: [
        "হুম, ওকে, আচ্ছা—এক শব্দেই সব কথার সমাপ্তি!",
        `${m.oneWordCount} বার এক শব্দের উত্তর! কিবোর্ডের স্পেসবার একদম নতুনের মতো আছে!`,
        "দশ লাইনের প্রশ্নের উত্তর এক কথায় ‘ওকে’—সত্যিকারের মিনিমালিস্ট!",
        "সময়ের দাম বোঝে—অতিরিক্ত অক্ষর খরচ করতে একদমই নারাজ!",
      ],
    }),
  },
  {
    id: "caps-shouter",
    emoji: "📢",
    colorKey: "coralSoft",
    minRequired: 0,
    getMetric: (m) => m.capsShoutCount,
    formatValue: (m) => `${m.capsShoutCount} shouts`,
    titleEn: {
      neutral: ["Caps Lock Shouter", "Megaphone Voice", "Loudspeaker"],
    },
    titleBn: {
      neutral: ["বড় হাতের চিৎকার", "মেগাফোন ভয়েস", "হাই ভলিউম", "ক্যাপস লক স্টার"],
    },
    lines: (m) => ({
      neutral: [
        "কথা না বলেই যেন মেগাফোনে চিৎকার করে যাচ্ছে!",
        `${m.capsShoutCount} বার অল-ক্যাপস! স্ক্রিন থেকেই সাউন্ড বের হয়ে আসে!`,
        "উত্তেজনা বেড়ে গেলে ক্যাপস লক বাটনটা লক হয়ে যায়!",
        "নরমাল ফন্টে আবেগ ধরে না—বড় হাতের অক্ষরেই সব জোর!",
      ],
    }),
  },
  {
    id: "streak-master",
    emoji: "🔥",
    colorKey: "coralSoft",
    minRequired: 1,
    getMetric: (m) => m.maxStreak,
    formatValue: (m) => `${m.maxStreak} days streak`,
    titleEn: {
      neutral: ["Streak Master", "Daily Anchor", "100% Attendance"],
    },
    titleBn: {
      neutral: ["টানা অ্যাক্টিভ", "ডেইলি স্ট্রিক বস", "১০০% হাজিরা", "প্রতিদিনের সঙ্গী"],
    },
    lines: (m) => ({
      neutral: [
        "একদিনও মিস নেই—গ্রুপের হাজিরা খাতায় ১০০% অ্যাটেনডেন্স!",
        `টানা ${m.maxStreak} দিন একটানা উপস্থিতি! স্ট্রিক ভাঙার কোনো চান্সই নেই!`,
        "ঝড়-বৃষ্টি যাই হোক, প্রতিদিন অন্তত একবার গ্রুপে ঢুঁ মারতেই হবে!",
        "গ্রুপের সবচেয়ে নিয়মিত মুখ—একদিনও ছুটি নেয় না!",
      ],
    }),
  },
  {
    id: "comeback-king",
    emoji: "🚀",
    colorKey: "butter",
    minRequired: 2,
    getMetric: (m) => m.longestGapDays,
    formatValue: (m) => `${m.longestGapDays} days gap`,
    titleEn: {
      male: ["Comeback Star", "Grand Return", "Mystery Hero"],
      female: ["Comeback Star", "Grand Return", "Surprise Diva"],
      neutral: ["Comeback Star", "Grand Return", "Plot Twist"],
    },
    titleBn: {
      male: ["কামব্যাক স্টার", "রাজকীয় এন্ট্রি", "সারপ্রাইজ হিরো", "বিরতির পর ঝড়"],
      female: ["কামব্যাক স্টার", "রাজকীয় এন্ট্রি", "সারপ্রাইজ কুইন", "বিরতির পর চমক"],
      neutral: ["কামব্যাক স্টার", "রাজকীয় এন্ট্রি", "সারপ্রাইজ ভিজিটর", "হঠাৎ উপস্থিতি"],
    },
    lines: (m) => ({
      neutral: [
        "অনেকদিন গায়েব থেকে একদম রাজকীয় এন্ট্রি!",
        `${m.longestGapDays} দিন উধাও থেকে হঠাৎ এমনভাবে ফিরল যেন কিছুই হয়নি!`,
        "সিজন ব্রেক নিয়ে আবার ধামাকা এন্ট্রি—সিনেমার চেয়ে কম নাকি!",
        "সবার খোঁজাখুঁজির পর হঠাৎ এসে বলে—‘কী অবস্থা সবার?’",
      ],
    }),
  },
  {
    id: "midnight-philosopher",
    emoji: "🌌",
    colorKey: "lilac",
    minRequired: 0,
    getMetric: (m) => m.midnightPhilosopherCount,
    formatValue: (m) => `${m.midnightPhilosopherCount} deep nights`,
    titleEn: {
      neutral: ["Midnight Philosopher", "Deep Thinker", "Night Sage"],
    },
    titleBn: {
      neutral: ["রাতের দার্শনিক", "গভীর চিন্তাবিদ", "মিডনাইট কবি", "জীবন-বিশ্লেষক"],
    },
    lines: (m) => ({
      neutral: [
        "গভীর রাতে জীবন, জগৎ আর গভীর চিন্তার লম্বা মেসেজ!",
        `${m.midnightPhilosopherCount} বার মাঝরাতে দার্শনিক মোড অন! পড়তে গিয়ে সবার ঘুম উধাও!`,
        "রাত ১টার পরই আসল বুদ্ধিবৃত্তিক আড্ডা খুলে বসে!",
        "দিনের বেলায় মজা, আর গভীর রাতে পুরো জীবনবোধের লেকচার!",
      ],
    }),
  },
  {
    id: "chai-planner",
    emoji: "☕",
    colorKey: "peach",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.chai,
    formatValue: (m) => `${m.topicCounts.chai} chai mentions`,
    titleEn: {
      neutral: ["Chai Planner", "Tong Captain", "Adda Host"],
    },
    titleBn: {
      neutral: ["চা-আড্ডার প্ল্যানার", "টং ক্যাপ্টেন", "চা-কফি লাভার", "আড্ডার আয়োজক"],
    },
    lines: (m) => ({
      neutral: [
        "চা আর টংয়ের আড্ডার ডাক এলেই সবার আগে রেডি!",
        `${m.topicCounts.chai} বার চা-আড্ডার প্ল্যান! রক্তে মনে হয় চা-ই বইছে!`,
        "‘টংয়ে আয়’ বলার জন্য সবসময় এক পায়ে খাড়া!",
        "প্ল্যান হোক বা না হোক, চায়ের কথা তুলতে কোনো ভুল নেই!",
      ],
    }),
  },
  {
    id: "foodie",
    emoji: "🍔",
    colorKey: "coralSoft",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.foodie,
    formatValue: (m) => `${m.topicCounts.foodie} food mentions`,
    titleEn: {
      neutral: ["Foodie", "Biryani Radar", "Feast Planner"],
    },
    titleBn: {
      neutral: ["খাবার পাগল", "বিরিয়ানি রাডার", "ফুচকা-ট্রিট বস", "খাদ্যরসিক"],
    },
    lines: (m) => ({
      neutral: [
        "বিরিয়ানি, ফুচকা আর খাওয়ার কথায় মনটা সবসময় উড়ুউড়ু!",
        `${m.topicCounts.foodie} বার খাবারের আলোচনা! ট্রিট কোথায় হবে সেই খোঁজেই ব্যস্ত!`,
        "চ্যাট যেদিকেই যাক, ঘুরেফিরে খাওয়া-দাওয়ার কথাতেই শেষ হয়!",
        "ফুড রিভিউয়ারদের মতো সব রেস্টুরেন্টের মেনু মুখস্থ!",
      ],
    }),
  },
  {
    id: "sports-pagol",
    emoji: "⚽",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.sports,
    formatValue: (m) => `${m.topicCounts.sports} sports msgs`,
    titleEn: {
      neutral: ["Sports Pagol", "Live Commentator", "Match Analyst"],
    },
    titleBn: {
      neutral: ["খেলাধুলা পাগল", "লাইভ ধারাভাষ্যকার", "ম্যাচ বিশ্লেষক", "স্পোর্টস গুরু"],
    },
    lines: (m) => ({
      neutral: [
        "খেলা শুরু হলেই গ্রুপে লাইভ ধারাভাষ্য চালু হয়ে যায়!",
        `${m.topicCounts.sports}টি খেলার মেসেজ! স্কোরকার্ডের চেয়েও দ্রুত আপডেট দেয়!`,
        "ম্যাচ হারলে কোচকে উপদেশ আর জিতলে উদযাপনে সবার আগে!",
        "টিভি না দেখলেও ওনার চ্যাট পড়লেই খেলার সব খবর পাওয়া যায়!",
      ],
    }),
  },
  {
    id: "gamer",
    emoji: "🎮",
    colorKey: "sky",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.gamer,
    formatValue: (m) => `${m.topicCounts.gamer} game msgs`,
    titleEn: {
      neutral: ["Gamer", "Squad Leader", "Lobby Captain"],
    },
    titleBn: {
      neutral: ["গেমার", "স্কোয়াড লিডার", "লবি ক্যাপ্টেন", "র‍্যাংক পুশার"],
    },
    lines: (m) => ({
      neutral: [
        "র‍্যাংক পুশ আর স্কোয়াড ডাকার জন্য সবসময় অনলাইন!",
        `${m.topicCounts.gamer} বার গেমিংয়ের ডাক! ‘একটা ম্যাচ খেলবি?’ ওনার জাতীয় প্রশ্ন!`,
        "পড়ালেখা বা ঘুমের চেয়ে স্কোয়াড মেটদের জোগাড় করা বেশি জরুরি!",
        "গ্রুপ চ্যাটটাই ওনার গেমিং লবি—সবসময় প্লেয়ার খুঁজছে!",
      ],
    }),
  },
  {
    id: "movie-pagol",
    emoji: "🎬",
    colorKey: "lilac",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.movie,
    formatValue: (m) => `${m.topicCounts.movie} movie msgs`,
    titleEn: {
      neutral: ["Movie Pagol", "Cinema Critic", "Series Binger"],
    },
    titleBn: {
      neutral: ["মুভি পাগল", "সিনেমা সমালোচক", "সিরিজ মাস্টার", "হল-রিভিউয়ার"],
    },
    lines: (m) => ({
      neutral: [
        "মুভি আর সিরিজের সব আপডেট আর রিভিউ ওনার কাছেই!",
        `${m.topicCounts.movie}টি মুভি-সিরিজের গল্প! ওয়াচলিস্ট মনে হয় অফুরন্ত!`,
        "কোন মুভি দেখা উচিত আর কোনটা স্কিপ—একাই পুরো গ্রুপের গাইড!",
        "স্পয়লার না দিয়েও মুভির প্রতি এমন আগ্রহ জাগিয়ে তোলে!",
      ],
    }),
  },
  {
    id: "exam-alarm",
    emoji: "📚",
    colorKey: "sky",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.exam,
    formatValue: (m) => `${m.topicCounts.exam} study alerts`,
    titleEn: {
      neutral: ["Exam Alarm", "Deadline Siren", "Study Reminder"],
    },
    titleBn: {
      neutral: ["পরীক্ষার অ্যালার্ম", "ডেডলাইন সাইরেন", "নোটস ম্যানেজার", "পড়ালেখা পুলিশ"],
    },
    lines: (m) => ({
      neutral: [
        "পরীক্ষা আর ডেডলাইন মনে করিয়ে দিয়ে সবার ঘুম হারাম করে!",
        `${m.topicCounts.exam} বার পরীক্ষা-অ্যাসাইনমেন্টের সতর্কতা! ওনার মেসেজ মানেই টেনশন!`,
        "আনন্দের আড্ডার মাঝখানে ‘কাল তো সাবমিশন’ বলে বোমা ফাটায়!",
        "গ্রুপের অলিখিত সিআর—কারো পড়ার কথা ভুলতে দেয় না!",
      ],
    }),
  },
  {
    id: "birthday-wisher",
    emoji: "🎂",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.birthday,
    formatValue: (m) => `${m.topicCounts.birthday} wishes`,
    titleEn: {
      neutral: ["Birthday Wisher", "Party Starter", "Cake Planner"],
    },
    titleBn: {
      neutral: ["উইশার", "বার্থডে ক্যাপ্টেন", "কেক-পার্টি প্ল্যানার", "উৎসব মুখর"],
    },
    lines: (m) => ({
      neutral: [
        "জন্মদিনের উইশ আর কেক-পার্টির প্ল্যানে সবার আগে!",
        `${m.topicCounts.birthday} বার জন্মদিনের শুভেচ্ছা! সবার জন্মদিন মনে রাখার সুপারপাওয়ার!`,
        "ঘড়ির কাঁটা ১২টা ছুঁতেই প্রথম উইশটা ওনার পক্ষ থেকেই আসে!",
        "কারো জন্মদিন মানেই ট্রিট আদায় করার মিশন শুরু!",
      ],
    }),
  },
  {
    id: "sorry-master",
    emoji: "🙏",
    colorKey: "peach",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.sorry,
    formatValue: (m) => `${m.topicCounts.sorry} sorry msgs`,
    titleEn: {
      neutral: ["Sorry Master", "Peace Keeper", "Polite Soul"],
    },
    titleBn: {
      neutral: ["সরি মাস্টার", "শান্তির দূত", "ভদ্র বন্ধু", "মাফ-মাস্টার"],
    },
    lines: (m) => ({
      neutral: [
        "কথায় কথায় সরি বলেই গ্রুপের শান্তি বজায় রাখে!",
        `${m.topicCounts.sorry} বার সরি—দোষ না থাকলেও ভদ্রতার খাতিরে সরি বলে ফেলে!`,
        "গ্রুপের সবচেয়ে বিনয়ী মানুষ—কারো মনে কষ্ট দিতে চায় না!",
        "দেরি করে রিপ্লাই দিলেও প্রথমেই একটা মিষ্টি সরি হাজির!",
      ],
    }),
  },
  {
    id: "motivator",
    emoji: "💪",
    colorKey: "mint",
    minRequired: 0,
    getMetric: (m) => m.topicCounts.motivator,
    formatValue: (m) => `${m.topicCounts.motivator} cheers`,
    titleEn: {
      neutral: ["Motivator", "Cheer Captain", "Hype Partner"],
    },
    titleBn: {
      neutral: ["মোটিভেটর", "চিয়ার ক্যাপ্টেন", "এনার্জি বুস্টার", "সাপোর্ট পিলার"],
    },
    lines: (m) => ({
      neutral: [
        "সাপোর্ট আর প্রশংসায় গ্রুপের সবাইকে চাঙ্গা রাখে!",
        `${m.topicCounts.motivator} বার উৎসাহ! যেকোনো ভালো কাজে ওনার হাততালি সবার আগে!`,
        "মন খারাপ থাকলে ওনার দুটো পজিটিভ কথাই যথেষ্ট!",
        "সবার পাশে থাকার মানসিকতায় গ্রুপের এক নম্বর চিয়ারলিডার!",
      ],
    }),
  },
];

// Fallback categories only if a huge group has more members than the 28 core+extra categories.
const FALLBACK_OVERFLOW_TITLES: GenderedText = {
  male: ["আড্ডার স্থায়ী সদস্য", "গ্রুপের নির্ভরযোগ্য ভাই", "সদা প্রস্তুত বন্ধু"],
  female: ["আড্ডার উজ্জ্বল সদস্য", "গ্রুপের ভরসার মানুষ", "সদা হাসিখুশি বন্ধু"],
  neutral: ["আড্ডার নিয়মিত মুখ", "গ্রুপের ভরসা", "চ্যাটবক্সের সঙ্গী"],
};

function buildAwardCard(
  def: AwardCategoryDef,
  member: MemberStats,
  variationSeed: number,
  memberSlotIndex: number
): AwardCard {
  const gender = detectMemberGender(member.name);
  const titlePick = variationSeed * 5 + memberSlotIndex * 3;
  const linePick = variationSeed * 7 + memberSlotIndex * 2;
  const enPick = variationSeed * 3 + memberSlotIndex;

  const linesPool = def.lines(member);
  return {
    id: def.id,
    emoji: def.emoji,
    titleEn: pickFromPool(def.titleEn, gender, enPick),
    titleBn: pickFromPool(def.titleBn, gender, titlePick),
    funnyLineBn: pickFromPool(linesPool, gender, linePick),
    neutralTitleEn: pickFromPool(def.titleEn, "neutral", enPick),
    neutralTitleBn: pickFromPool(def.titleBn, "neutral", titlePick),
    neutralFunnyLineBn: pickFromPool(linesPool, "neutral", linePick),
    winner: member.name,
    value: def.formatValue(member),
    colorKey: def.colorKey,
    bgColor: CANDY_FILLS[def.colorKey],
  };
}

/**
 * Generates exactly 1 unique award card per member in the group (`awards.length === members.length`).
 * Increasing `variationSeed` rotates each member to a different qualifying category (if available)
 * and cycles through fresh Bengali/English titles and roast descriptions.
 */
export function generateAwards(summary: GroupSummary, variationSeed = 0): AwardCard[] {
  const members = summary.members;
  if (members.length === 0 || summary.totalMessages === 0) {
    return [];
  }

  // Precompute max score per category so we know how strongly each member stands out in each category.
  const categoryMax = new Map<string, number>();
  for (const def of AWARD_CATEGORIES) {
    if (def.isGhost) continue;
    let maxVal = 0;
    for (const m of members) {
      const val = def.getMetric(m);
      if (val > maxVal) maxVal = val;
    }
    categoryMax.set(def.id, maxVal);
  }

  const lowestCount = members[members.length - 1]?.messageCount ?? 0;
  const highestCount = members[0]?.messageCount ?? 0;

  // Build ranked qualifying categories for each member.
  const memberRankings = members.map((member, memberIdx) => {
    const scored: Array<{ def: AwardCategoryDef; score: number }> = [];

    for (let catIdx = 0; catIdx < AWARD_CATEGORIES.length; catIdx++) {
      const def = AWARD_CATEGORIES[catIdx];

      if (def.isGhost) {
        // Ghost requires >= 2 members and only applies to the quietest member(s), never the top chatter on a tie.
        if (members.length < 2) continue;
        if (member.messageCount > lowestCount) continue;
        if (memberIdx === 0 && highestCount === lowestCount) continue;
        scored.push({ def, score: 2.35 });
        continue;
      }

      if (def.isFastest) {
        if (member.medianReplySeconds === null) continue;
        const val = def.getMetric(member);
        const maxVal = categoryMax.get(def.id) || 1;
        scored.push({ def, score: val / maxVal + 0.35 });
        continue;
      }

      const val = def.getMetric(member);
      if (val <= def.minRequired) continue;
      const maxVal = categoryMax.get(def.id) || 1;
      // Reward categories where this member leads or is close to top.
      const dominance = val / maxVal;
      const leaderBonus = val === maxVal ? 1.0 : 0;
      // Core first 8 categories get a slight priority on round 0 so iconic awards lead.
      const coreBonus = catIdx < 8 ? 0.25 : 0;
      scored.push({ def, score: leaderBonus + dominance + coreBonus });
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.def.id.localeCompare(b.def.id);
    });

    return { member, memberIdx, scored };
  });

  // Order assignment: on round 0 start with top-active / clearest leaders first,
  // on remix rounds rotate member assignment order and rotate each member's category offset.
  const usedCategories = new Set<string>();
  const cards: AwardCard[] = [];

  // Determine member processing order (rotated gently on variationSeed > 0 so category claims shift).
  const orderIndices = members.map((_, i) => i);
  if (variationSeed > 0 && orderIndices.length > 1) {
    const shift = variationSeed % orderIndices.length;
    orderIndices.push(...orderIndices.splice(0, shift));
  }

  // First ensure iconic Ghost Member is reserved cleanly if >=2 members and on round 0,
  // or let the natural scoring assign unique categories to every member.
  const assignedByMemberIdx = new Map<number, AwardCard>();

  for (const mIdx of orderIndices) {
    const { member, scored } = memberRankings[mIdx];
    const available = scored.filter((item) => !usedCategories.has(item.def.id));

    if (available.length > 0) {
      // On variationSeed === 0 pick #0 (strongest fit).
      // On variationSeed > 0 rotate across top eligible categories so the member gets a DIFFERENT category!
      const topWindow = Math.min(available.length, Math.max(2, Math.min(5, available.length)));
      const pickIdx = variationSeed === 0 ? 0 : (variationSeed + mIdx) % topWindow;
      const chosen = available[pickIdx];
      usedCategories.add(chosen.def.id);
      assignedByMemberIdx.set(
        mIdx,
        buildAwardCard(chosen.def, member, variationSeed, mIdx)
      );
    } else {
      // Overflow fallback only if a massive group (>28 members) exhausts all unique categories.
      const gender = detectMemberGender(member.name);
      const colorKey = CANDY_ROTATION[(mIdx + variationSeed) % CANDY_ROTATION.length];
      const titlePick = variationSeed * 3 + mIdx;
      assignedByMemberIdx.set(mIdx, {
        id: `adda-member-${mIdx}`,
        emoji: "✨",
        titleEn: "Adda Member",
        titleBn: pickFromPool(FALLBACK_OVERFLOW_TITLES, gender, titlePick),
        funnyLineBn: `${member.messageCount}টি মেসেজ আর ${member.activeDays} দিন অ্যাক্টিভ থেকে গ্রুপের আড্ডা জমিয়েছে!`,
        neutralTitleEn: "Adda Member",
        neutralTitleBn: pickFromPool(FALLBACK_OVERFLOW_TITLES, "neutral", titlePick),
        neutralFunnyLineBn: `${member.messageCount}টি মেসেজ আর ${member.activeDays} দিন অ্যাক্টিভ থেকে গ্রুপের আড্ডা জমিয়েছে!`,
        winner: member.name,
        value: `${member.messageCount} messages`,
        colorKey,
        bgColor: CANDY_FILLS[colorKey],
      });
    }
  }

  // Preserve clean presentation order: message-leader first, down the member list
  for (let i = 0; i < members.length; i++) {
    const card = assignedByMemberIdx.get(i);
    if (card) cards.push(card);
  }

  // Guarantee no two adjacent cards share a candy fill color.
  for (let i = 1; i < cards.length; i++) {
    if (cards[i].colorKey === cards[i - 1].colorKey) {
      const nextPreferred = CANDY_ROTATION.find(
        (key) =>
          key !== cards[i - 1].colorKey &&
          (i + 1 >= cards.length || key !== cards[i + 1].colorKey)
      );
      if (nextPreferred) {
        cards[i] = {
          ...cards[i],
          colorKey: nextPreferred,
          bgColor: CANDY_FILLS[nextPreferred],
        };
      }
    }
  }

  return cards;
}
