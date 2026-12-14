export interface Message {
  date: Date;
  sender: string;
  text: string;
  isMedia: boolean;
}

const ANDROID_HEADER_RE =
  /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s+-\s+(.*)$/;
const IPHONE_HEADER_RE =
  /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]\s+(.*)$/;

const INVISIBLE_DIRECTIONAL_RE = /[\uFEFF\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const SPECIAL_SPACE_RE = /[\u202f\u00a0]/g;

const SYSTEM_PATTERNS: RegExp[] = [
  /^(?:You|[^:]+?) (?:added\s+(?!:)|removed\s+(?!:)|left\.?$|created group(?:\s+(?!:)|$)|changed (?:the subject|this group's icon|the group description)(?:\s+(?!:)|$)|joined using this group's invite link(?:\s+(?!:)|$)|pinned a message\.?$|is now an admin\.?$)/i,
  /^Messages and calls are end-to-end encrypted(?!\s*:)/i,
  /^[^:]+?'s security code changed(?!\s*:)/i,
  /^[^:]+? changed their phone number(?!\s*:)/i,
];

// iOS exports sometimes prefix system lines with "Group Name: ". Only evaluate on iOS lines.
const IOS_GROUP_SYSTEM_RE =
  /^[^:]+:\s*(?:Messages and calls are end-to-end encrypted(?!\s*:)|[^:]+?'s security code changed(?!\s*:)|[^:]+? changed their phone number(?!\s*:)|(?:You|[^:]+?)\s+(?:added\s+(?!:).+|removed\s+(?!:).+|left\.?$|created group(?:\s+(?!:)|$)|changed (?:the subject|this group's icon|the group description)(?:\s+(?!:)|$)|joined using this group's invite link(?:\s+(?!:)|$)|pinned a message\.?$|is now an admin\.?$))/i;

const SENDER_SPLIT_RE = /^([^:]+?):\s?(.*)$/;
const DELETED_OR_CALL_RE =
  /^(?:You deleted this message\.?|This message was deleted\.?|Missed voice call|Missed video call)$/i;
const MEDIA_RE =
  /^(?:<media omitted>|image omitted|video omitted|audio omitted|sticker omitted|gif omitted|document omitted|contact card omitted|<attached:[^>]+>)$/i;

const TIME_RE = /^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([APap][Mm]))?$/;

type HeaderFormat = "android" | "ios";

interface RawHeaderLine {
  format: HeaderFormat;
  p1: number;
  p2: number;
  year: number;
  timeStr: string;
  payload: string;
}

type ParsedLine =
  | { kind: "header"; header: RawHeaderLine }
  | { kind: "continuation"; text: string };

function normalizeHeaderText(str: string): string {
  return str.replace(INVISIBLE_DIRECTIONAL_RE, "").replace(SPECIAL_SPACE_RE, " ");
}

function stripDirectionalChars(str: string): string {
  return str.replace(INVISIBLE_DIRECTIONAL_RE, "");
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1] ?? 0;
}

function expandYear(yearRaw: number): number {
  if (yearRaw >= 100) return yearRaw;
  return yearRaw <= 79 ? 2000 + yearRaw : 1900 + yearRaw;
}

function parseTime(timeStr: string): { hour: number; minute: number; second: number } | null {
  const normalized = normalizeHeaderText(timeStr).trim();
  const match = TIME_RE.exec(normalized);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] ? Number(match[3]) : 0;
  const meridiem = match[4]?.toUpperCase();

  if (minute < 0 || minute > 59 || second < 0 || second > 59) {
    return null;
  }

  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "AM") {
      hour = hour === 12 ? 0 : hour;
    } else {
      hour = hour === 12 ? 12 : hour + 12;
    }
  } else {
    if (hour < 0 || hour > 23) return null;
  }

  return { hour, minute, second };
}

function buildValidatedDate(
  p1: number,
  p2: number,
  year: number,
  timeStr: string,
  dayFirst: boolean
): Date | null {
  const day = dayFirst ? p1 : p2;
  const month = dayFirst ? p2 : p1;

  if (year < 1900 || year > 2999) return null;
  if (month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;

  const time = parseTime(timeStr);
  if (!time) return null;

  return new Date(year, month - 1, day, time.hour, time.minute, time.second, 0);
}

function evaluateOrder(headers: RawHeaderLine[], dayFirst: boolean): { invalid: number; backward: number } {
  let invalid = 0;
  let backward = 0;
  let prevTime: number | null = null;

  for (const h of headers) {
    const dt = buildValidatedDate(h.p1, h.p2, h.year, h.timeStr, dayFirst);
    if (!dt) {
      invalid++;
      continue;
    }
    const ts = dt.getTime();
    if (prevTime !== null && ts < prevTime) {
      backward++;
    }
    prevTime = ts;
  }

  return { invalid, backward };
}

function resolveDayFirst(headers: RawHeaderLine[]): boolean {
  if (headers.length === 0) return true;

  let hasP1Over12 = false;
  let hasP2Over12 = false;

  for (const h of headers) {
    if (h.p1 > 12) hasP1Over12 = true;
    if (h.p2 > 12) hasP2Over12 = true;
  }

  if (hasP1Over12 && !hasP2Over12) return true;
  if (hasP2Over12 && !hasP1Over12) return false;

  const dmyScore = evaluateOrder(headers, true);
  const mdyScore = evaluateOrder(headers, false);

  if (dmyScore.invalid !== mdyScore.invalid) {
    return dmyScore.invalid < mdyScore.invalid;
  }
  if (dmyScore.backward !== mdyScore.backward) {
    return dmyScore.backward < mdyScore.backward;
  }
  return true;
}

function isSystemPayload(normalizedPayload: string, format: HeaderFormat): boolean {
  if (SYSTEM_PATTERNS.some((pattern) => pattern.test(normalizedPayload))) {
    return true;
  }
  return format === "ios" && IOS_GROUP_SYSTEM_RE.test(normalizedPayload);
}

export function parseWhatsAppChat(text: string): Message[] {
  if (!text || !text.trim()) return [];

  const cleanText = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = cleanText.split("\n");

  const parsedLines: ParsedLine[] = [];
  const headers: RawHeaderLine[] = [];

  for (const rawLine of lines) {
    const headerCandidate = normalizeHeaderText(rawLine);
    const androidMatch = ANDROID_HEADER_RE.exec(headerCandidate);
    const iosMatch = androidMatch ? null : IPHONE_HEADER_RE.exec(headerCandidate);
    const match = androidMatch ?? iosMatch;

    if (match) {
      const dateParts = match[1].split("/");
      const p1 = Number(dateParts[0]);
      const p2 = Number(dateParts[1]);
      const year = expandYear(Number(dateParts[2]));
      const header: RawHeaderLine = {
        format: androidMatch ? "android" : "ios",
        p1,
        p2,
        year,
        timeStr: match[2],
        payload: match[3],
      };
      headers.push(header);
      parsedLines.push({ kind: "header", header });
    } else {
      parsedLines.push({ kind: "continuation", text: stripDirectionalChars(rawLine) });
    }
  }

  const dayFirst = resolveDayFirst(headers);
  const messages: Message[] = [];
  let currentMessage: Message | null = null;

  for (const entry of parsedLines) {
    if (entry.kind === "continuation") {
      if (currentMessage !== null) {
        currentMessage.text = currentMessage.text
          ? `${currentMessage.text}\n${entry.text}`
          : entry.text;
      }
      continue;
    }

    const { format, p1, p2, year, timeStr, payload } = entry.header;
    const date = buildValidatedDate(p1, p2, year, timeStr, dayFirst);
    if (!date) {
      currentMessage = null;
      continue;
    }

    const normalizedPayload = stripDirectionalChars(payload).trimStart();
    if (isSystemPayload(normalizedPayload, format)) {
      currentMessage = null;
      continue;
    }

    const senderMatch = SENDER_SPLIT_RE.exec(normalizedPayload);
    if (!senderMatch) {
      currentMessage = null;
      continue;
    }

    const sender = senderMatch[1].trim();
    const rawBody = senderMatch[2];
    const bodyTrimmed = rawBody.trim();

    if (!sender || DELETED_OR_CALL_RE.test(bodyTrimmed)) {
      currentMessage = null;
      continue;
    }

    const isMedia = MEDIA_RE.test(bodyTrimmed);
    const msg: Message = {
      date,
      sender,
      text: isMedia ? bodyTrimmed : rawBody,
      isMedia,
    };

    messages.push(msg);
    // Continuations append only to valid non-media user messages.
    currentMessage = isMedia ? null : msg;
  }

  return messages;
}
