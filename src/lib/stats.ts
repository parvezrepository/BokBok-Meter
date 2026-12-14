import type { Message } from "./parser";

export interface TopicCounts {
  chai: number;
  foodie: number;
  sports: number;
  gamer: number;
  movie: number;
  exam: number;
  birthday: number;
  sorry: number;
  motivator: number;
}

export interface MemberStats {
  name: string;
  messageCount: number;
  wordCount: number;
  emojiCount: number;
  mediaCount: number;
  linkCount: number;
  nightCount: number;
  earlyBirdCount: number;
  activeDays: number;
  longestMessage: number;
  longestMessagePreview: string;
  questionCount: number;
  laughCount: number;
  fastReplyCount: number;
  medianReplySeconds: number | null;
  conversationStarterCount: number;
  lastWordCount: number;
  doubleTextCount: number;
  oneWordCount: number;
  capsShoutCount: number;
  maxStreak: number;
  longestGapDays: number;
  midnightPhilosopherCount: number;
  topicCounts: TopicCounts;
}

export interface GroupSummary {
  totalMessages: number;
  memberCount: number;
  dateRange: { start: Date; end: Date };
  busiestDay: { dateKey: string; label: string; count: number };
  totalDays: number;
  members: MemberStats[];
}

const URL_RE = /https?:\/\/[^\s]+|www\.[^\s]+/gi;
const EMOJI_RE =
  /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*/gu;
const LAUGH_EMOJI_RE = /[😂🤣😹😆😅]/gu;
const LAUGH_TOKEN_RE =
  /(?<![\p{L}\p{M}\p{N}])(?:(?:ha){2,}a*h*|(?:he){2,}e*h*|(?:hi){2,}i*h*|lol+z?|lmao+|rofl+|xd|(?:হা){2,}|খিক(?:খিক)*|হো\s*হো|(?:হু){2,})(?![\p{L}\p{M}\p{N}])/giu;

const QUESTION_WORD_RE =
  /(?<![\p{L}\p{M}\p{N}])(?:koto|keno|kobe|kothay|kothai|kemon|kon|কী|কেমন|কবে|কোথায়|কেন|কত)(?![\p{L}\p{M}\p{N}])/iu;

const ONE_WORD_RE =
  /^(?:h+m+|o+k+(?:ay)?|a+c+h+a+|thik|y+e+s+|y+e+a+h+|n+o+|h+a+|n+a+|j+i+|হুম+|ওকে|আচ্ছা|হ্যাঁ|না|জি|ঠিক)$/iu;

function wb(terms: string[]): RegExp {
  return new RegExp(
    `(?<![\\p{L}\\p{M}\\p{N}])(?:${terms.join("|")})(?![\\p{L}\\p{M}\\p{N}])`,
    "iu"
  );
}

const TOPIC_PATTERNS: Record<keyof TopicCounts, RegExp> = {
  chai: wb([
    "chai",
    "cha",
    "tea",
    "coffee",
    "adda",
    "tong",
    "tapri",
    "চা",
    "চায়ের",
    "কফি",
    "আড্ডা",
    "টং",
  ]),
  foodie: wb([
    "biryani",
    "biriyani",
    "kacchi",
    "khawa",
    "khabar",
    "food",
    "pizza",
    "burger",
    "fuchka",
    "khuda",
    "hungry",
    "lunch",
    "dinner",
    "breakfast",
    "restaurant",
    "বিরিয়ানি",
    "কাচ্চি",
    "খাওয়া",
    "খাবার",
    "ক্ষুধা",
    "ফুচকা",
    "বার্গার",
    "পিৎজা",
    "রেস্টুরেন্ট",
  ]),
  sports: wb([
    "cricket",
    "football",
    "goal",
    "match",
    "wicket",
    "six",
    "world cup",
    "ipl",
    "bpl",
    "messi",
    "ronaldo",
    "shakib",
    "tamim",
    "ক্রিকেট",
    "ফুটবল",
    "ম্যাচ",
    "গোল",
    "উইকেট",
    "খেলা",
    "সাকিব",
  ]),
  gamer: wb([
    "game",
    "gaming",
    "pubg",
    "free fire",
    "valorant",
    "fifa",
    "gta",
    "minecraft",
    "ranked",
    "lobby",
    "squad",
    "গেম",
    "গেমিং",
    "খেলবি",
    "স্কোয়াড",
  ]),
  movie: wb([
    "movie",
    "film",
    "series",
    "netflix",
    "episode",
    "season",
    "cinema",
    "trailer",
    "anime",
    "drama",
    "নাটক",
    "মুভি",
    "সিনেমা",
    "সিরিজ",
    "এপিসোড",
  ]),
  exam: wb([
    "exam",
    "assignment",
    "deadline",
    "quiz",
    "viva",
    "thesis",
    "lab",
    "semester",
    "cgpa",
    "study",
    "porashona",
    "porikkha",
    "class",
    "attendance",
    "পরীক্ষা",
    "অ্যাসাইনমেন্ট",
    "পড়াশোনা",
    "ক্লাস",
    "রেজাল্ট",
    "সেমিস্টার",
  ]),
  birthday: wb([
    "birthday",
    "bday",
    "hbd",
    "happy birthday",
    "cake",
    "party",
    "jonmodin",
    "জন্মদিন",
    "শুভ জন্মদিন",
    "কেক",
    "পার্টি",
  ]),
  sorry: wb([
    "sorry",
    "maaf",
    "maf",
    "apologize",
    "my bad",
    "bhul",
    "দুঃখিত",
    "সরি",
    "মাফ",
    "ভুল",
  ]),
  motivator: wb([
    "thanks",
    "thank you",
    "dhonnobad",
    "proud",
    "awesome",
    "great job",
    "well done",
    "you got this",
    "best of luck",
    "all the best",
    "support",
    "kudos",
    "শাবাশ",
    "ধন্যবাদ",
    "অভিনন্দন",
    "সাপোর্ট",
    "শুভকামনা",
    "সেরা",
  ]),
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateKeyLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return `${d} ${MONTH_NAMES[m - 1] ?? ""} ${y}`;
}

function utcDayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

interface MemberAccumulator {
  stats: MemberStats;
  dayKeys: Set<string>;
  replyDeltas: number[];
}

function createMemberAccumulator(name: string): MemberAccumulator {
  return {
    stats: {
      name,
      messageCount: 0,
      wordCount: 0,
      emojiCount: 0,
      mediaCount: 0,
      linkCount: 0,
      nightCount: 0,
      earlyBirdCount: 0,
      activeDays: 0,
      longestMessage: 0,
      longestMessagePreview: "",
      questionCount: 0,
      laughCount: 0,
      fastReplyCount: 0,
      medianReplySeconds: null,
      conversationStarterCount: 0,
      lastWordCount: 0,
      doubleTextCount: 0,
      oneWordCount: 0,
      capsShoutCount: 0,
      maxStreak: 0,
      longestGapDays: 0,
      midnightPhilosopherCount: 0,
      topicCounts: {
        chai: 0,
        foodie: 0,
        sports: 0,
        gamer: 0,
        movie: 0,
        exam: 0,
        birthday: 0,
        sorry: 0,
        motivator: 0,
      },
    },
    dayKeys: new Set<string>(),
    replyDeltas: [],
  };
}

function computeMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeGroupStats(messages: Message[]): GroupSummary {
  const validMessages = messages
    .map((m, idx) => ({ msg: m, idx }))
    .filter(({ msg }) => msg.date instanceof Date && !Number.isNaN(msg.date.getTime()));

  if (validMessages.length === 0) {
    return {
      totalMessages: 0,
      memberCount: 0,
      dateRange: { start: new Date(0), end: new Date(0) },
      busiestDay: { dateKey: "", label: "", count: 0 },
      totalDays: 0,
      members: [],
    };
  }

  validMessages.sort((a, b) => {
    const diff = a.msg.date.getTime() - b.msg.date.getTime();
    return diff !== 0 ? diff : a.idx - b.idx;
  });

  const sorted = validMessages.map((item) => item.msg);
  const memberMap = new Map<string, MemberAccumulator>();
  const dayCounts = new Map<string, number>();
  const dayLastSender = new Map<string, string>();

  const SIX_HOURS_MS = 6 * 3600 * 1000;
  const TEN_MINUTES_MS = 10 * 60 * 1000;

  let prevMsg: Message | null = null;

  for (const msg of sorted) {
    let acc = memberMap.get(msg.sender);
    if (!acc) {
      acc = createMemberAccumulator(msg.sender);
      memberMap.set(msg.sender, acc);
    }

    const st = acc.stats;
    st.messageCount += 1;

    const dateKey = toLocalDateKey(msg.date);
    acc.dayKeys.add(dateKey);
    dayCounts.set(dateKey, (dayCounts.get(dateKey) ?? 0) + 1);
    dayLastSender.set(dateKey, msg.sender);

    const hour = msg.date.getHours();
    if (hour >= 0 && hour <= 4) {
      st.nightCount += 1;
    } else if (hour >= 5 && hour <= 8) {
      st.earlyBirdCount += 1;
    }

    if (prevMsg === null || msg.date.getTime() - prevMsg.date.getTime() >= SIX_HOURS_MS) {
      st.conversationStarterCount += 1;
    }

    if (prevMsg !== null) {
      const deltaMs = msg.date.getTime() - prevMsg.date.getTime();
      if (msg.sender === prevMsg.sender) {
        if (deltaMs >= 0 && deltaMs <= TEN_MINUTES_MS) {
          st.doubleTextCount += 1;
        }
      } else {
        const deltaSeconds = deltaMs / 1000;
        if (deltaSeconds > 0 && deltaSeconds <= 3600) {
          acc.replyDeltas.push(deltaSeconds);
          if (deltaSeconds <= 120) {
            st.fastReplyCount += 1;
          }
        }
      }
    }

    if (msg.isMedia) {
      st.mediaCount += 1;
    } else {
      const urlMatches = msg.text.match(URL_RE);
      if (urlMatches) {
        st.linkCount += urlMatches.length;
      }

      const strippedText = msg.text.replace(URL_RE, " ").normalize("NFC").trim();
      if (strippedText.length > st.longestMessage) {
        st.longestMessage = strippedText.length;
        st.longestMessagePreview =
          strippedText.length > 90 ? `${strippedText.slice(0, 87).trimEnd()}...` : strippedText;
      }

      const words = strippedText ? strippedText.split(/\s+/).filter(Boolean) : [];
      st.wordCount += words.length;

      if (hour >= 0 && hour <= 4 && words.length >= 15) {
        st.midnightPhilosopherCount += 1;
      }

      const emojis = msg.text.match(EMOJI_RE);
      if (emojis) {
        st.emojiCount += emojis.length;
      }

      if (
        strippedText.includes("?") ||
        strippedText.includes("？") ||
        QUESTION_WORD_RE.test(strippedText)
      ) {
        st.questionCount += 1;
      }

      const laughEmojis = strippedText.match(LAUGH_EMOJI_RE);
      const laughTokens = strippedText.match(LAUGH_TOKEN_RE);
      st.laughCount += (laughEmojis?.length ?? 0) + (laughTokens?.length ?? 0);

      const oneWordCandidate = strippedText.replace(/[.!?,~]+$/g, "").trim();
      if (oneWordCandidate && ONE_WORD_RE.test(oneWordCandidate)) {
        st.oneWordCount += 1;
      }

      const upperCount = (strippedText.match(/[A-Z]/g) ?? []).length;
      const lowerCount = (strippedText.match(/[a-z]/g) ?? []).length;
      const totalAsciiLetters = upperCount + lowerCount;
      if (upperCount >= 4 && totalAsciiLetters > 0 && upperCount / totalAsciiLetters >= 0.7) {
        st.capsShoutCount += 1;
      }

      for (const topic of Object.keys(TOPIC_PATTERNS) as Array<keyof TopicCounts>) {
        if (TOPIC_PATTERNS[topic].test(strippedText)) {
          st.topicCounts[topic] += 1;
        }
      }
    }

    prevMsg = msg;
  }

  for (const [dateKey, count] of dayCounts.entries()) {
    if (count >= 2) {
      const lastSender = dayLastSender.get(dateKey);
      if (lastSender) {
        const acc = memberMap.get(lastSender);
        if (acc) {
          acc.stats.lastWordCount += 1;
        }
      }
    }
  }

  for (const acc of memberMap.values()) {
    const st = acc.stats;
    st.activeDays = acc.dayKeys.size;

    const sortedDays = Array.from(acc.dayKeys).map(utcDayNumber).sort((a, b) => a - b);
    if (sortedDays.length > 0) {
      let currentStreak = 1;
      let maxStreak = 1;
      let longestGapDays = 0;

      for (let i = 1; i < sortedDays.length; i++) {
        const diff = sortedDays[i] - sortedDays[i - 1];
        if (diff === 1) {
          currentStreak += 1;
          if (currentStreak > maxStreak) maxStreak = currentStreak;
        } else {
          currentStreak = 1;
          if (diff >= 3 && diff > longestGapDays) {
            longestGapDays = diff;
          }
        }
      }

      st.maxStreak = maxStreak;
      st.longestGapDays = longestGapDays;
    }

    if (acc.replyDeltas.length >= 3) {
      st.medianReplySeconds = computeMedian(acc.replyDeltas);
    } else {
      st.medianReplySeconds = null;
    }
  }

  const members = Array.from(memberMap.values())
    .map((acc) => acc.stats)
    .sort((a, b) => b.messageCount - a.messageCount || a.name.localeCompare(b.name));

  let busiestKey = "";
  let busiestCount = 0;
  for (const [key, count] of dayCounts.entries()) {
    if (count > busiestCount) {
      busiestCount = count;
      busiestKey = key;
    }
  }

  const start = sorted[0].date;
  const end = sorted[sorted.length - 1].date;
  const startKey = toLocalDateKey(start);
  const endKey = toLocalDateKey(end);
  const totalDays = Math.max(1, utcDayNumber(endKey) - utcDayNumber(startKey) + 1);

  return {
    totalMessages: sorted.length,
    memberCount: members.length,
    dateRange: { start, end },
    busiestDay: {
      dateKey: busiestKey,
      label: busiestKey ? formatDateKeyLabel(busiestKey) : "",
      count: busiestCount,
    },
    totalDays,
    members,
  };
}
