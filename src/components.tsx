import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import type { GroupSummary } from "./lib/stats";
import type { AwardCard as AwardCardData } from "./lib/awards";
import {
  AddaMascot,
  AwardPropIcon,
  BubbleHighlight,
  CARD_LAYER_SHADOWS,
  CLAY,
  ClayButton,
  ClayPanel,
  ExportStepIllustration,
  StatTile,
  StickerBadge,
  UiIcon,
} from "./addaClay";

export interface AppError {
  title: string;
  message: string;
}

export interface ExportTarget {
  award: AwardCardData;
  maskedWinner: string;
  hideNames: boolean;
  index: number;
  total: number;
  mode: "download" | "share";
}

interface ExportGuideModalProps {
  open: boolean;
  onClose: () => void;
  onPickFile: () => void;
}

function ExportGuideModal({ open, onClose, onPickFile }: ExportGuideModalProps) {
  const [platform, setPlatform] = useState<"android" | "ios">("android");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const steps: Array<{
    step: 1 | 2 | 3 | 4;
    titleBn: string;
    descBn: string;
    tipBn: string;
  }> =
    platform === "android"
      ? [
          {
            step: 1,
            titleBn: "গ্রুপ খুলে ⋮ → More ট্যাপ করো",
            descBn:
              "WhatsApp-এ তোমার গ্রুপ চ্যাট ওপেন করে একদম উপরে ডানদিকের ৩ ডট (⋮) মেনুতে ট্যাপ করো, তারপর More বাছাই করো।",
            tipBn: "MENU: ⋮ → MORE",
          },
          {
            step: 2,
            titleBn: "Export chat → Without media দাও",
            descBn:
              "More-এর ভেতরে Export chat ট্যাপ করে ‘Without media’ সিলেক্ট করো। ছবি-ভিডিও ছাড়া ফাইল ১ সেকেন্ডে তৈরি হবে!",
            tipBn: "ALWAYS PICK WITHOUT MEDIA",
          },
          {
            step: 3,
            titleBn: ".txt বা .zip হলে Extract করে নাও",
            descBn:
              "ফাইলটি Files / Downloads-এ সেভ করো। সরাসরি .txt পেলে রেডি! আর যদি .zip ফাইল আসে, ফাইলে ট্যাপ করে Extract / Unzip করে ভেতরের .txt নাও।",
            tipBn: ".ZIP → UNZIP → .TXT",
          },
          {
            step: 4,
            titleBn: "এখানে এসে .txt ফাইল আপলোড করো",
            descBn:
              "নিচের ‘Select .txt file’ বাটনে ট্যাপ করে সেই .txt ফাইলটি বেছে নাও। সাথে সাথেই কার্ড রেডি—ফাইল ব্রাউজারের বাইরে যাবে না!",
            tipBn: "100% BROWSER PRIVATE",
          },
        ]
      : [
          {
            step: 1,
            titleBn: "গ্রুপের নামের উপর ট্যাপ করো",
            descBn:
              "iPhone-এ WhatsApp গ্রুপ খুলে একদম উপরে গ্রুপের নামের উপর ট্যাপ করে Group Info পেজ ওপেন করো, তারপর নিচে স্ক্রল করো।",
            tipBn: "TAP GROUP NAME → SCROLL",
          },
          {
            step: 2,
            titleBn: "Export Chat → Without Media দাও",
            descBn:
              "নিচের দিকে ‘Export Chat’ অপশনে ট্যাপ করে অবশ্যই ‘Without Media’ বেছে নাও, এরপর ‘Save to Files’ দাও।",
            tipBn: "WITHOUT MEDIA = SUPERFAST",
          },
          {
            step: 3,
            titleBn: "Files অ্যাপে .zip ট্যাপ করে Extract করো",
            descBn:
              "iPhone সাধারণত .zip ফাইল দেয়। Files অ্যাপে গিয়ে ওই .zip ফাইলে একবার ট্যাপ করলেই অটো Unzip হয়ে একটা ফোল্ডার তৈরি হবে—ভেতরে পাবে _chat.txt!",
            tipBn: "TAP .ZIP → _CHAT.TXT",
          },
          {
            step: 4,
            titleBn: "এখানে এসে _chat.txt আপলোড করো",
            descBn:
              "আমাদের পেজে ‘Select .txt file’ ট্যাপ করে ফোল্ডারের ভেতর থেকে _chat.txt বেছে নাও। ব্যস, সাথে সাথেই অ্যাওয়ার্ড কার্ড তৈরি!",
            tipBn: "NO UPLOAD TO SERVER",
          },
        ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--clay-ink)]/60 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="animate-adda-pop relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px_28px_28px_10px] border-[3.5px] border-[var(--clay-ink)] bg-[var(--clay-cream)] p-4 shadow-[8px_8px_0_var(--clay-ink)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AddaMascot mood="happy" size="sm" className="shrink-0" />
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-[var(--clay-green)]">
                STEP-BY-STEP VISUAL GUIDE
              </p>
              <h2
                id="guide-modal-title"
                className="text-lg font-black leading-snug text-[var(--clay-ink)] sm:text-xl"
              >
                WhatsApp চ্যাট ডাউনলোড, Extract ও আপলোড গাইড
              </h2>
            </div>
          </div>

          <ClayButton
            variant="white"
            onClick={onClose}
            aria-label="গাইড বন্ধ করো"
            className="h-11 w-11 shrink-0 !px-0 !py-0"
          >
            <UiIcon name="close" className="h-5 w-5" />
          </ClayButton>
        </div>

        {/* Platform Toggle */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <ClayButton
            variant={platform === "android" ? "green" : "white"}
            aria-pressed={platform === "android"}
            onClick={() => setPlatform("android")}
            className="flex-1 text-xs sm:flex-none sm:text-sm"
          >
            <UiIcon name="android" className="h-4 w-4" />
            <span>Android ফোন</span>
          </ClayButton>
          <ClayButton
            variant={platform === "ios" ? "butter" : "white"}
            aria-pressed={platform === "ios"}
            onClick={() => setPlatform("ios")}
            className="flex-1 text-xs sm:flex-none sm:text-sm"
          >
            <UiIcon name="apple" className="h-4 w-4" />
            <span>iPhone (iOS)</span>
          </ClayButton>
        </div>

        {/* 4 Illustrated Steps */}
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {steps.map((item) => (
            <div
              key={`${platform}-${item.step}`}
              className="flex flex-col gap-2.5 rounded-[22px_22px_22px_8px] border-[3px] border-[var(--clay-ink)] bg-[var(--clay-white)] p-3.5 shadow-[4px_4px_0_var(--clay-ink)]"
            >
              <ExportStepIllustration platform={platform} step={item.step} />

              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-butter)] text-xs font-black text-[var(--clay-ink)]">
                  {["১", "২", "৩", "৪"][item.step - 1]}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-black leading-snug text-[var(--clay-ink)]">
                    {item.titleBn}
                  </p>
                  <p className="mt-1 text-xs font-bold leading-relaxed text-[var(--clay-ink-muted)]">
                    {item.descBn}
                  </p>
                  <span className="mt-2 inline-block rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-mint)] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[var(--clay-ink)]">
                    {item.tipBn}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Action Buttons */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <ClayButton variant="white" onClick={onClose} className="sm:w-auto">
            <span>বন্ধ করো</span>
          </ClayButton>
          <ClayButton
            variant="green"
            onClick={() => {
              onClose();
              onPickFile();
            }}
            className="sm:w-auto"
          >
            <UiIcon name="upload" className="h-4 w-4" />
            <span>এখনই .txt ফাইল আপলোড করো</span>
          </ClayButton>
        </div>
      </div>
    </div>
  );
}

interface HomeViewProps {
  onFileSelected: (file: File) => void;
  onDemoClick: () => void;
  error: AppError | null;
  onClearError: () => void;
  isProcessing?: boolean;
}

export function HomeView({
  onFileSelected,
  onDemoClick,
  error,
  onClearError,
  isProcessing = false,
}: HomeViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    // Reset input so re-uploading the same file still fires onChange.
    e.currentTarget.value = "";
    if (file) {
      onFileSelected(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <div className="adda-pattern-bg min-h-screen text-[var(--clay-ink)]">
      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-7 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Header with Adda Mascot */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-3 flex flex-col items-center gap-3 sm:flex-row-reverse sm:items-end sm:gap-5">
            <AddaMascot
              mood={isProcessing ? "typing" : isDragging ? "excited" : error ? "calm" : "happy"}
              size="lg"
              className="shrink-0"
            />
            <div className="flex flex-col items-center sm:items-start sm:text-left">
              <StickerBadge tint="white" rotateClass="-rotate-2" className="mb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--clay-green)]" />
                <span className="text-[11px] font-black uppercase tracking-widest">
                  BOKBOK METER
                </span>
              </StickerBadge>

              <h1 className="text-3xl font-black leading-[1.2] tracking-tight text-[var(--clay-ink)] sm:text-5xl">
                তোমাদের{" "}
                <span className="mt-1 inline-block sm:mt-0">
                  <BubbleHighlight>বকবক মিটার</BubbleHighlight>
                </span>
              </h1>
            </div>
          </div>

          <p className="mx-auto mt-2 max-w-xl text-sm font-bold leading-relaxed text-[var(--clay-ink-muted)] sm:text-base">
            WhatsApp গ্রুপের{" "}
            <code className="rounded-lg border-2 border-[var(--clay-ink)] bg-[var(--clay-butter)] px-1.5 py-0.5 text-xs font-black text-[var(--clay-ink)]">
              .txt
            </code>{" "}
            চ্যাট থেকে বানাও মজাদার অ্যাওয়ার্ড কার্ড—ডাউনলোড করে শেয়ার করো গ্রুপে!
          </p>

          {/* 3 Feature Sticker Badges */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <StickerBadge tint="mint" rotateClass="-rotate-2">
              <UiIcon name="lock" className="h-3.5 w-3.5" />
              <span>১০০% প্রাইভেট</span>
            </StickerBadge>
            <StickerBadge tint="butter" rotateClass="rotate-2">
              <UiIcon name="bubble" className="h-3.5 w-3.5" />
              <span>ব্রাউজারেই প্রসেস হয়</span>
            </StickerBadge>
            <StickerBadge tint="sky" rotateClass="-rotate-1">
              <UiIcon name="trophy" className="h-3.5 w-3.5" />
              <span>সবার জন্য আলাদা অ্যাওয়ার্ড</span>
            </StickerBadge>
          </div>
        </header>

        {/* Parsing / Loading State */}
        {isProcessing ? (
          <ClayPanel
            tailSide="right"
            fill="mint"
            className="animate-adda-pop flex flex-col items-center justify-center gap-3 p-6 text-center sm:flex-row sm:text-left"
          >
            <AddaMascot mood="typing" size="md" />
            <div>
              <p className="text-lg font-black text-[var(--clay-ink)]">আড্ডা পড়ছি...</p>
              <p className="mt-1 text-xs font-bold text-[var(--clay-ink-muted)] sm:text-sm">
                মেসেজ, ইমোজি আর রাতজাগা হিসাব গুনে অ্যাওয়ার্ড বানানো হচ্ছে!
              </p>
            </div>
          </ClayPanel>
        ) : null}

        {/* Error State */}
        {error ? (
          <ClayPanel
            tailSide="left"
            fill="coralSoft"
            className="animate-adda-pop p-4 sm:p-5"
          >
            <div role="alert" className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AddaMascot mood="calm" size="sm" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[var(--clay-ink)] bg-[var(--clay-white)] text-[var(--clay-ink)]">
                      <UiIcon name="alert" className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-sm font-black text-[var(--clay-ink)] sm:text-base">
                      {error.title}
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-[var(--clay-ink)] sm:text-sm">
                    {error.message}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:ml-auto">
                <ClayButton
                  variant="white"
                  onClick={() => {
                    onClearError();
                    inputRef.current?.click();
                  }}
                  className="text-xs"
                >
                  আরেকটা ফাইল দাও
                </ClayButton>
                <ClayButton
                  variant="butter"
                  onClick={onClearError}
                  aria-label="Error বার্তা বন্ধ করো"
                  className="px-3 text-xs"
                >
                  ঠিক আছে
                </ClayButton>
              </div>
            </div>
          </ClayPanel>
        ) : null}

        {/* Upload Card */}
        <section aria-label="WhatsApp চ্যাট আপলোড">
          <ClayPanel
            tailSide="left"
            fill="white"
            tape="left"
            className={`p-4 transition-transform duration-150 sm:p-6 ${
              isDragging ? "-translate-y-1 shadow-[8px_8px_0_var(--clay-ink)]" : ""
            }`}
          >
            <input
              ref={inputRef}
              id="chat-file-input"
              type="file"
              accept=".txt,text/plain"
              onChange={handleFileChange}
              className="sr-only"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-[22px_22px_22px_8px] border-[3px] border-dashed transition-colors ${
                isDragging
                  ? "border-[var(--clay-coral)] bg-[var(--clay-peach)]/55"
                  : "border-[var(--clay-ink)] bg-[var(--clay-mint)]/45 hover:bg-[var(--clay-mint)]/65"
              }`}
            >
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => inputRef.current?.click()}
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-3.5 rounded-[20px_20px_20px_8px] px-4 py-8 text-center focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--clay-ink)] disabled:cursor-wait disabled:opacity-60"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-[20px_20px_20px_8px] border-[3px] border-[var(--clay-ink)] bg-[var(--clay-white)] text-[var(--clay-ink)] shadow-[4px_4px_0_var(--clay-ink)]">
                  <UiIcon name="upload" className="h-7 w-7" />
                </span>

                <div>
                  <p className="text-lg font-black text-[var(--clay-ink)] sm:text-xl">
                    {isDragging
                      ? "ছেড়ে দাও!"
                      : isProcessing
                        ? "আড্ডা পড়ছি..."
                        : "WhatsApp চ্যাট .txt ফাইল আপলোড করো"}
                  </p>
                  <p className="mt-1 text-xs font-bold text-[var(--clay-ink-muted)] sm:text-sm">
                    {isDragging
                      ? "এখনই ছেড়ে দিলে প্রসেস শুরু হবে"
                      : "ফাইল এখানে টেনে আনো (drag & drop) অথবা ট্যাপ করে বাছাই করো"}
                  </p>
                </div>

                <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[3px] border-[var(--clay-ink)] bg-[var(--clay-green)] px-5 py-2 text-sm font-extrabold text-[var(--clay-white)] shadow-[4px_4px_0_var(--clay-ink)]">
                  <UiIcon name="bubble" className="h-4 w-4" />
                  <span>Select .txt file</span>
                </span>
              </button>
            </div>

            {/* Dotted "অথবা" Divider with Small Center Bubble */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-0 flex-1 border-t-[3px] border-dotted border-[var(--clay-ink)]/40" />
              <span className="rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-cream)] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)]">
                অথবা
              </span>
              <div className="h-0 flex-1 border-t-[3px] border-dotted border-[var(--clay-ink)]/40" />
            </div>

            {/* Coral Demo CTA */}
            <ClayButton
              variant="coral"
              disabled={isProcessing}
              onClick={onDemoClick}
              className="min-h-[54px] w-full text-base sm:text-lg"
            >
              <UiIcon name="party" className="h-5 w-5" />
              <span>Demo দেখো</span>
              <span className="rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-white)] px-2.5 py-0.5 text-xs font-black text-[var(--clay-ink)]">
                6 friends
              </span>
            </ClayButton>

            <div className="mt-4 flex flex-col items-center gap-3">
              <ClayButton
                variant="butter"
                onClick={() => setShowGuideModal(true)}
                className="w-full text-xs sm:text-sm"
              >
                <UiIcon name="help" className="h-4 w-4 shrink-0" />
                <span>কীভাবে চ্যাট ডাউনলোড ও আপলোড করবে?</span>
                <span className="rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-white)] px-2 py-0.5 text-[10px] font-black">
                  ছবিসহ শিখো
                </span>
              </ClayButton>

              <StickerBadge tint="mint">
                <UiIcon name="lock" className="h-3.5 w-3.5" />
                <span>তোমার chat server-এ যাবে না</span>
              </StickerBadge>
            </div>
          </ClayPanel>
        </section>

        {/* Export Guide Section */}
        <section aria-labelledby="export-guide-heading">
          <div className="mb-4 flex flex-col items-center justify-between gap-2.5 text-center sm:flex-row sm:text-left">
            <div>
              <h2
                id="export-guide-heading"
                className="text-xl font-black tracking-tight text-[var(--clay-ink)] sm:text-2xl"
              >
                কীভাবে export করবে?
              </h2>
              <p className="mt-1 text-xs font-bold text-[var(--clay-ink-muted)] sm:text-sm">
                ছবি/ভিডিও ছাড়াই শুধু{" "}
                <strong className="font-black text-[var(--clay-ink)]">Without media</strong> দিয়ে
                এক্সপোর্ট করো—ফাইল অনেক ছোট ও দ্রুত হবে।
              </p>
            </div>

            <ClayButton
              variant="white"
              onClick={() => setShowGuideModal(true)}
              className="shrink-0 text-xs"
            >
              <UiIcon name="help" className="h-4 w-4" />
              <span>ছবিসহ সহজ গাইড</span>
            </ClayButton>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Android Panel */}
            <ClayPanel tailSide="left" fill="white" tape="right" className="p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--clay-ink)] bg-[var(--clay-mint)] text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)]">
                  <UiIcon name="android" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--clay-ink-muted)]">
                    Android Guide
                  </p>
                  <h3 className="text-base font-black text-[var(--clay-ink)]">Android ফোনে</h3>
                </div>
              </div>

              <ol className="mt-4 space-y-2.5">
                {[
                  <>
                    গ্রুপ চ্যাট খুলে ডানদিকে <strong>⋮ (More)</strong> ট্যাপ করো
                  </>,
                  <>
                    <strong>More → Export chat</strong> বাছাই করো
                  </>,
                  <>
                    <strong>Without media</strong> দিয়ে <strong>.txt</strong> সেভ করো
                  </>,
                ].map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-2xl border-2 border-[var(--clay-ink)] bg-[var(--clay-cream)] p-2.5 text-xs font-bold leading-relaxed text-[var(--clay-ink)]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-mint)] text-xs font-black">
                      {["১", "২", "৩"][i]}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </ClayPanel>

            {/* iPhone Panel */}
            <ClayPanel tailSide="right" fill="white" tape="left" className="p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--clay-ink)] bg-[var(--clay-sky)] text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)]">
                  <UiIcon name="apple" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--clay-ink-muted)]">
                    iPhone Guide
                  </p>
                  <h3 className="text-base font-black text-[var(--clay-ink)]">iPhone (iOS)</h3>
                </div>
              </div>

              <ol className="mt-4 space-y-2.5">
                {[
                  <>গ্রুপের নামের উপর ট্যাপ করো</>,
                  <>
                    নিচে গিয়ে <strong>Export Chat → Without Media</strong> দাও
                  </>,
                  <>
                    <strong>.zip</strong> ফাইল পেলে unzip করে <strong>_chat.txt</strong> নাও
                  </>,
                ].map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-2xl border-2 border-[var(--clay-ink)] bg-[var(--clay-cream)] p-2.5 text-xs font-bold leading-relaxed text-[var(--clay-ink)]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-sky)] text-xs font-black">
                      {["১", "২", "৩"][i]}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </ClayPanel>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex items-center justify-center gap-2 pb-2 text-center text-xs font-bold text-[var(--clay-ink-muted)]">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--clay-ink)] bg-[var(--clay-green)]"
          />
          <span>তোমার chat server-এ যাবে না • পেজ লোড হওয়ার পর সম্পূর্ণ Offline-এ চলে</span>
        </footer>
      </main>

      <ExportGuideModal
        open={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        onPickFile={() => inputRef.current?.click()}
      />
    </div>
  );
}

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

function formatShortDate(date: Date, includeYear = true): string {
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()] ?? "";
  return includeYear ? `${day} ${month} ${date.getFullYear()}` : `${day} ${month}`;
}

function formatDateRange(start: Date, end: Date): string {
  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate()
  ) {
    return formatShortDate(start, true);
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatShortDate(start, false)} – ${formatShortDate(end, true)}`;
  }
  return `${formatShortDate(start, true)} – ${formatShortDate(end, true)}`;
}

const EXPORT_FONT_FAMILY =
  '"Noto Sans Bengali", "Hind Siliguri", "Kohinoor Bangla", "Bangla MN", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

interface AwardCardSurfaceProps {
  card: AwardCardData;
  index: number;
  total: number;
  displayWinner: string;
  hideNames?: boolean;
  size?: "screen" | "export";
}

/**
 * Shared portrait award card surface used identically on screen and inside the 540x675 (2x => 1080x1350)
 * html-to-image export node. Uses explicit hex colors so Tailwind v4 oklch() never breaks PNG capture.
 */
function AwardCardSurface({
  card,
  index,
  total,
  displayWinner,
  hideNames = false,
  size = "screen",
}: AwardCardSurfaceProps) {
  const isExport = size === "export";
  const layerShadow = CARD_LAYER_SHADOWS[card.colorKey];
  const titleEn = hideNames ? card.neutralTitleEn : card.titleEn;
  const titleBn = hideNames ? card.neutralTitleBn : card.titleBn;
  const funnyLineBn = hideNames ? card.neutralFunnyLineBn : card.funnyLineBn;

  return (
    <div
      style={{
        width: "100%",
        height: isExport ? "100%" : undefined,
        minHeight: isExport ? undefined : "448px",
        boxSizing: "border-box",
        backgroundColor: card.bgColor,
        color: CLAY.ink,
        border: `3.5px solid ${CLAY.ink}`,
        borderRadius: isExport ? "34px 34px 34px 12px" : "28px 28px 28px 10px",
        boxShadow: isExport
          ? `6px 6px 0 ${layerShadow}, 11px 11px 0 ${CLAY.ink}`
          : `5px 5px 0 ${layerShadow}, 9px 9px 0 ${CLAY.ink}`,
        padding: isExport ? "28px" : "20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: isExport ? "14px" : "12px",
        position: "relative",
        fontFamily: EXPORT_FONT_FAMILY,
      }}
    >
      {/* Top Row: #n/12 white pill + category ink pill */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <span
          style={{
            backgroundColor: CLAY.white,
            color: CLAY.ink,
            border: `2px solid ${CLAY.ink}`,
            borderRadius: "9999px",
            padding: isExport ? "6px 14px" : "4px 11px",
            fontSize: isExport ? "14px" : "12px",
            fontWeight: 900,
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          #{index + 1} / {total}
        </span>

        <span
          style={{
            backgroundColor: CLAY.ink,
            color: CLAY.white,
            border: `2px solid ${CLAY.ink}`,
            borderRadius: "9999px",
            padding: isExport ? "6px 14px" : "4px 11px",
            fontSize: isExport ? "12px" : "11px",
            fontWeight: 800,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {titleEn}
        </span>
      </div>

      {/* Center Hero: Big Clay Prop + Heavy Bengali Title + White Winner Bubble */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: isExport ? "12px" : "10px",
        }}
      >
        <AwardPropIcon awardId={card.id} size={isExport ? 74 : 62} />

        <h3
          style={{
            margin: 0,
            fontSize: isExport ? "32px" : "25px",
            fontWeight: 900,
            lineHeight: 1.18,
            color: CLAY.ink,
          }}
        >
          {titleBn}
        </h3>

        {/* White Winner Panel with Top-Left Bubble Tail */}
        <div
          style={{
            position: "relative",
            width: "100%",
            boxSizing: "border-box",
            backgroundColor: CLAY.white,
            border: `2.5px solid ${CLAY.ink}`,
            borderRadius: "20px 20px 20px 8px",
            boxShadow: `4px 4px 0 ${CLAY.ink}`,
            padding: isExport ? "18px 20px" : "14px 16px",
            marginTop: "6px",
          }}
        >
          {/* Ink-outlined bubble tail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 22 14"
            style={{
              position: "absolute",
              top: "-12px",
              left: "24px",
              width: "22px",
              height: "14px",
            }}
          >
            <path d="M2 14 L10 2 L19 14 Z" fill={CLAY.white} />
            <path
              d="M2 14 L10 2 L19 14"
              fill="none"
              stroke={CLAY.ink}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>

          <p
            style={{
              margin: 0,
              fontSize: isExport ? "12px" : "11px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: CLAY.inkMuted,
            }}
          >
            বিজয়ী • WINNER
          </p>

          <p
            style={{
              margin: "6px 0 0 0",
              fontSize: isExport ? "34px" : "28px",
              fontWeight: 900,
              lineHeight: 1.15,
              color: CLAY.ink,
              wordBreak: "break-word",
            }}
          >
            {displayWinner}
          </p>

          <span
            style={{
              marginTop: "10px",
              display: "inline-block",
              backgroundColor: CLAY.butter,
              color: CLAY.ink,
              border: `2px solid ${CLAY.ink}`,
              borderRadius: "9999px",
              padding: isExport ? "5px 14px" : "4px 12px",
              fontSize: isExport ? "15px" : "13px",
              fontWeight: 900,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {card.value}
          </span>
        </div>
      </div>

      {/* Roast Line + Brand Footer inside Card */}
      <div
        style={{
          borderTop: `2.5px dashed ${CLAY.ink}`,
          paddingTop: isExport ? "14px" : "10px",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: isExport ? "17px" : "14px",
            fontWeight: 700,
            lineHeight: 1.48,
            color: CLAY.ink,
          }}
        >
          {funnyLineBn}
        </p>

        <div
          style={{
            marginTop: isExport ? "14px" : "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            fontSize: isExport ? "12px" : "11px",
            fontWeight: 900,
            color: CLAY.ink,
          }}
        >
          <span>বকবক মিটার • BokBok Meter</span>
        </div>
      </div>
    </div>
  );
}

interface AwardCardProps {
  card: AwardCardData;
  index: number;
  total: number;
  displayWinner: string;
  hideNames: boolean;
  onDownload: (card: AwardCardData, index: number) => void;
  onShare: (card: AwardCardData, index: number) => void;
  isDownloading: boolean;
  anyBusy: boolean;
}

export function AwardCard({
  card,
  index,
  total,
  displayWinner,
  hideNames,
  onDownload,
  onShare,
  isDownloading,
  anyBusy,
}: AwardCardProps) {
  return (
    <article className="flex w-[84%] shrink-0 snap-center flex-col gap-3.5 pb-2 pr-2 sm:w-[348px]">
      <AwardCardSurface
        card={card}
        index={index}
        total={total}
        displayWinner={displayWinner}
        hideNames={hideNames}
        size="screen"
      />

      {/* Action Buttons BELOW the Export Surface */}
      <div className="grid grid-cols-2 gap-2.5 pr-1">
        <ClayButton
          variant="white"
          disabled={anyBusy}
          onClick={() => onDownload(card, index)}
          className="px-3 py-2 text-xs"
        >
          <UiIcon name="download" className="h-4 w-4 shrink-0" />
          <span>{isDownloading ? "তৈরি হচ্ছে..." : "PNG ডাউনলোড"}</span>
        </ClayButton>

        <ClayButton
          variant="green"
          disabled={anyBusy}
          onClick={() => onShare(card, index)}
          className="px-3 py-2 text-xs"
        >
          <UiIcon name="share" className="h-4 w-4 shrink-0" />
          <span>শেয়ার করো</span>
        </ClayButton>
      </div>
    </article>
  );
}

interface ExportCardNodeProps {
  target: ExportTarget;
  nodeRef: RefObject<HTMLDivElement | null>;
}

export function ExportCardNode({ target, nodeRef }: ExportCardNodeProps) {
  const { award, maskedWinner, hideNames, index, total } = target;

  return (
    <div
      style={{
        position: "fixed",
        left: "-9999px",
        top: 0,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      {/* 540x675 logical frame rendered at pixelRatio: 2 => crisp 1080x1350 PNG with unclipped shadows */}
      <div
        ref={nodeRef}
        style={{
          width: "540px",
          height: "675px",
          boxSizing: "border-box",
          backgroundColor: CLAY.cream,
          padding: "22px 28px 28px 22px",
          display: "flex",
          alignItems: "stretch",
          justifyContent: "center",
          fontFamily: EXPORT_FONT_FAMILY,
        }}
      >
        <AwardCardSurface
          card={award}
          index={index}
          total={total}
          displayWinner={maskedWinner}
          hideNames={hideNames}
          size="export"
        />
      </div>
    </div>
  );
}

interface LeaderboardProps {
  summary: GroupSummary;
  maskName: (name: string) => string;
}

function getRankTileClass(index: number): string {
  if (index === 0) return "bg-[var(--clay-butter)]";
  if (index === 1) return "bg-[var(--clay-mint)]";
  if (index === 2) return "bg-[var(--clay-sky)]";
  return "bg-[var(--clay-white)]";
}

export function Leaderboard({ summary, maskName }: LeaderboardProps) {
  const topCount = summary.members[0]?.messageCount ?? 1;

  return (
    <section aria-labelledby="leaderboard-heading">
      <ClayPanel tailSide="left" fill="white" tape="right" className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--clay-ink)] bg-[var(--clay-mint)] text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)]">
              <UiIcon name="chart" className="h-5 w-5" />
            </span>
            <h2
              id="leaderboard-heading"
              className="text-lg font-black text-[var(--clay-ink)] sm:text-xl"
            >
              গ্রুপ লিডারবোর্ড
            </h2>
          </div>

          <StickerBadge tint="cream" className="bg-[var(--clay-cream)]">
            <span className="tabular-nums">
              মোট {summary.totalMessages.toLocaleString()} মেসেজের হিসাব
            </span>
          </StickerBadge>
        </div>

        <ol className="mt-4 space-y-3">
          {summary.members.map((member, index) => {
            const sharePct =
              summary.totalMessages > 0
                ? Math.round((member.messageCount / summary.totalMessages) * 100)
                : 0;
            const barWidth = Math.max(6, Math.round((member.messageCount / topCount) * 100));

            return (
              <li
                key={member.name}
                className="rounded-[20px_20px_20px_8px] border-2 border-[var(--clay-ink)] bg-[var(--clay-cream)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--clay-ink)] text-xs font-black text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)] tabular-nums ${getRankTileClass(
                        index
                      )}`}
                    >
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-[var(--clay-ink)] sm:text-base">
                        {maskName(member.name)}
                      </p>
                      <p className="text-[11px] font-bold text-[var(--clay-ink-muted)] tabular-nums">
                        {member.activeDays} দিন active • {member.emojiCount} ইমোজি
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-sm font-black text-[var(--clay-ink)]">
                      {member.messageCount.toLocaleString()} msgs
                    </p>
                    <p className="text-xs font-black text-[var(--clay-green)]">{sharePct}%</p>
                  </div>
                </div>

                {/* Solid Ink-Outlined Progress Bar (No Gradient) */}
                <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-white)]">
                  <div
                    style={{ width: `${barWidth}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      index === 0 ? "bg-[var(--clay-coral)]" : "bg-[var(--clay-green)]"
                    }`}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </ClayPanel>
    </section>
  );
}

interface ResultViewProps {
  summary: GroupSummary;
  awards: AwardCardData[];
  sourceLabel: string;
  hideNames: boolean;
  variationSeed: number;
  onToggleHideNames: () => void;
  onRegenerateAwards: () => void;
  onReset: () => void;
  maskName: (name: string) => string;
  onDownloadCard: (card: AwardCardData, index: number) => void;
  onShareCard: (card: AwardCardData, index: number) => void;
  downloadingId: string | null;
}

export function ResultView({
  summary,
  awards,
  sourceLabel,
  hideNames,
  variationSeed,
  onToggleHideNames,
  onRegenerateAwards,
  onReset,
  maskName,
  onDownloadCard,
  onShareCard,
  downloadingId,
}: ResultViewProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const lockedTargetRef = useRef<{ index: number; until: number } | null>(null);

  const computeCenteredIndex = () => {
    const el = carouselRef.current;
    if (!el || awards.length === 0) return 0;
    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0) return 0;

    if (el.scrollLeft <= 6) {
      return 0;
    }
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      return children.length - 1;
    }

    const containerRect = el.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < children.length; i++) {
      const childRect = children[i].getBoundingClientRect();
      const childCenter = childRect.left + childRect.width / 2;
      const dist = Math.abs(childCenter - containerCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    return closestIdx;
  };

  const handleScroll = () => {
    const lock = lockedTargetRef.current;
    if (lock && Date.now() < lock.until) {
      return;
    }
    lockedTargetRef.current = null;
    setActiveIndex(computeCenteredIndex());
  };

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const onScrollEnd = () => {
      lockedTargetRef.current = null;
      setActiveIndex(computeCenteredIndex());
    };
    el.addEventListener("scrollend", onScrollEnd);
    return () => el.removeEventListener("scrollend", onScrollEnd);
  });

  const scrollToCard = (targetIdx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(awards.length - 1, targetIdx));
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      lockedTargetRef.current = { index: clamped, until: Date.now() + 450 };
      setActiveIndex(clamped);
      child.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  };

  const handleCarouselKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollToCard(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToCard(activeIndex - 1);
    }
  };

  return (
    <div className="adda-pattern-bg min-h-screen overflow-x-hidden text-[var(--clay-ink)]">
      {/* Sticky Top Action Bar */}
      <header className="sticky top-0 z-20 border-b-[3px] border-[var(--clay-ink)] bg-[var(--clay-cream)]/95">
        <div className="mx-auto flex max-w-[900px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <AddaMascot mood="happy" size="sm" className="hidden shrink-0 sm:block" />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-[var(--clay-green)]">
                BOKBOK METER
              </p>
              <p className="max-w-[165px] truncate text-sm font-black text-[var(--clay-ink)] sm:max-w-[280px]">
                {sourceLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ClayButton
              variant={hideNames ? "butter" : "white"}
              aria-pressed={hideNames}
              onClick={onToggleHideNames}
              className="px-3.5 py-2 text-xs"
            >
              <UiIcon name={hideNames ? "eyeOff" : "eye"} className="h-4 w-4 shrink-0" />
              <span>নাম লুকাও</span>
              {hideNames ? (
                <span className="rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-white)] px-1.5 py-0.5 text-[10px] font-black uppercase leading-none">
                  ON
                </span>
              ) : null}
            </ClayButton>

            <ClayButton variant="white" onClick={onReset} className="px-3.5 py-2 text-xs">
              <UiIcon name="refresh" className="h-4 w-4 shrink-0" />
              <span>আরেকটা group দেখো</span>
            </ClayButton>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-4 py-6 pb-16 sm:px-6">
        {/* Hero Stats Panel */}
        <section aria-labelledby="summary-heading" className="animate-adda-pop">
          <ClayPanel tailSide="right" fill="white" tape="left" className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1
                id="summary-heading"
                className="text-2xl font-black tracking-tight text-[var(--clay-ink)] sm:text-3xl"
              >
                তোমাদের <BubbleHighlight>বকবক মিটার</BubbleHighlight>
              </h1>
              <StickerBadge tint="coralSoft" className="tabular-nums">
                <span>{summary.totalDays} দিনের আড্ডা</span>
              </StickerBadge>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatTile
                tint="mint"
                labelBn="মোট মেসেজ"
                captionEn="Total Messages"
                value={summary.totalMessages.toLocaleString()}
              />
              <StatTile
                tint="butter"
                labelBn="মেম্বার"
                captionEn="Members"
                value={summary.memberCount}
              />
              <StatTile
                tint="sky"
                labelBn="সময়কাল"
                captionEn="Date Range"
                value={formatDateRange(summary.dateRange.start, summary.dateRange.end)}
                compactValue
              />
              <StatTile
                tint="peach"
                labelBn="সবচেয়ে ব্যস্ত দিন"
                captionEn="Busiest Day"
                value={summary.busiestDay.label}
                subline={`${summary.busiestDay.count} msgs`}
                compactValue
              />
            </div>
          </ClayPanel>
        </section>

        {/* Swipeable Award Cards Carousel */}
        <section
          aria-labelledby="awards-heading"
          className="animate-adda-pop"
          style={{ animationDelay: "70ms" }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--clay-ink)] bg-[var(--clay-butter)] text-[var(--clay-ink)] shadow-[2px_2px_0_var(--clay-ink)]">
                <UiIcon name="trophy" className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="awards-heading"
                  className="text-lg font-black text-[var(--clay-ink)] sm:text-xl"
                >
                  {awards.length} জন মেম্বারের {awards.length}টি Award
                </h2>
                <p className="text-xs font-bold text-[var(--clay-ink-muted)]">
                  সবার জন্য ১টি করে কার্ড • অন্য টাইটেল দেখতে ‘নতুন কার্ড বানাও’ চাপো
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StickerBadge tint="white" className="tabular-nums">
                <span aria-live="polite">
                  {activeIndex + 1} / {awards.length}
                </span>
              </StickerBadge>

              <ClayButton
                variant="white"
                aria-label="Previous award"
                disabled={activeIndex <= 0}
                onClick={() => scrollToCard(activeIndex - 1)}
                className="h-11 w-11 !px-0 !py-0"
              >
                <UiIcon name="arrowLeft" className="h-5 w-5" />
              </ClayButton>

              <ClayButton
                variant="white"
                aria-label="Next award"
                disabled={activeIndex >= awards.length - 1}
                onClick={() => scrollToCard(activeIndex + 1)}
                className="h-11 w-11 !px-0 !py-0"
              >
                <UiIcon name="arrowRight" className="h-5 w-5" />
              </ClayButton>
            </div>
          </div>

          <div
            ref={carouselRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="অ্যাওয়ার্ড কার্ডগুলো (তীর চিহ্ন দিয়ে ঘোরানো যাবে)"
            onScroll={handleScroll}
            onKeyDown={handleCarouselKeyDown}
            className="scrollbar-hide relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 scroll-smooth focus-visible:outline-3 focus-visible:outline-[var(--clay-ink)] sm:mx-0 sm:px-1"
          >
            {awards.map((card, index) => (
              <AwardCard
                key={`${variationSeed}-${card.winner}-${card.id}`}
                card={card}
                index={index}
                total={awards.length}
                displayWinner={maskName(card.winner)}
                hideNames={hideNames}
                onDownload={onDownloadCard}
                onShare={onShareCard}
                isDownloading={downloadingId === card.id}
                anyBusy={downloadingId !== null}
              />
            ))}
          </div>

          {/* Carousel Dot Indicators */}
          {awards.length > 1 ? (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              {awards.map((card, index) => (
                <button
                  key={`${variationSeed}-${card.winner}-${card.id}`}
                  type="button"
                  aria-label={`Award ${index + 1} দেখো`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => scrollToCard(index)}
                  className="flex h-7 min-w-[20px] cursor-pointer items-center justify-center px-0.5 focus-visible:outline-3 focus-visible:outline-[var(--clay-ink)]"
                >
                  <span
                    className={`block h-3 rounded-full border-2 border-[var(--clay-ink)] transition-all ${
                      index === activeIndex
                        ? "w-7 bg-[var(--clay-coral)]"
                        : "w-3 bg-[var(--clay-white)] hover:bg-[var(--clay-butter)]"
                    }`}
                  />
                </button>
              ))}
            </div>
          ) : null}

          {/* Generate Another / Remix Awards Button */}
          <div className="mt-4 flex justify-center">
            <ClayButton
              variant="butter"
              onClick={() => {
                onRegenerateAwards();
                scrollToCard(0);
              }}
              className="w-full max-w-sm text-sm"
            >
              <UiIcon name="sparkles" className="h-4 w-4 shrink-0" />
              <span>নতুন কার্ড বানাও</span>
              {variationSeed > 0 ? (
                <span className="rounded-full border-2 border-[var(--clay-ink)] bg-[var(--clay-white)] px-2 py-0.5 text-[11px] font-black">
                  Mix #{variationSeed + 1}
                </span>
              ) : null}
            </ClayButton>
          </div>
        </section>

        {/* Leaderboard */}
        <div className="animate-adda-pop" style={{ animationDelay: "140ms" }}>
          <Leaderboard summary={summary} maskName={maskName} />
        </div>

        {/* Bottom Restart CTA */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <ClayButton
            variant="green"
            onClick={onReset}
            className="min-h-[54px] w-full max-w-sm text-base"
          >
            <UiIcon name="refresh" className="h-5 w-5" />
            <span>আরেকটা group দেখো</span>
          </ClayButton>

          <p className="flex items-center justify-center gap-2 text-center text-xs font-bold text-[var(--clay-ink-muted)]">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--clay-ink)] bg-[var(--clay-green)]"
            />
            <span>তোমার chat server-এ যাবে না • সম্পূর্ণ ব্রাউজারে প্রসেস হয়েছে</span>
          </p>
        </div>
      </main>
    </div>
  );
}
