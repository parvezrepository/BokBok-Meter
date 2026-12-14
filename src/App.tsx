import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { parseWhatsAppChat } from "./lib/parser";
import { computeGroupStats, type GroupSummary } from "./lib/stats";
import { generateAwards, type AwardCard } from "./lib/awards";
import { SAMPLE_CHAT } from "./lib/sampleChat";
import { ToastBanner } from "./addaClay";
import {
  ExportCardNode,
  HomeView,
  ResultView,
  type AppError,
  type ExportTarget,
} from "./components";

interface WrappedResult {
  summary: GroupSummary;
  awards: AwardCard[];
  sourceLabel: string;
}

function validateAndParseChat(
  rawText: string,
  sourceLabel: string
): { result: WrappedResult } | { error: AppError } {
  if (rawText.includes("\0")) {
    return {
      error: {
        title: "ভুল ফাইল ফরম্যাট (Binary file)",
        message:
          "এই ফাইলটি প্লেইন টেক্সট নয়। অনুগ্রহ করে WhatsApp থেকে এক্সপোর্ট করা সঠিক .txt চ্যাট ফাইল দাও।",
      },
    };
  }

  if (!rawText.trim()) {
    return {
      error: {
        title: "ফাইলটি খালি (Empty chat)",
        message: "এই ফাইলে কোনো লেখা নেই। সঠিক WhatsApp .txt চ্যাট ফাইল আপলোড করো।",
      },
    };
  }

  const messages = parseWhatsAppChat(rawText);
  if (messages.length === 0) {
    return {
      error: {
        title: "কোনো WhatsApp মেসেজ পাওয়া যায়নি",
        message:
          "ফাইলটি WhatsApp চ্যাট এক্সপোর্টের ফরম্যাটে নেই। Without media দিয়ে নতুন করে .txt এক্সপোর্ট করে চেষ্টা করো।",
      },
    };
  }

  const summary = computeGroupStats(messages);
  if (summary.memberCount < 2) {
    return {
      error: {
        title: "কমপক্ষে ২ জন মেম্বার দরকার",
        message: `এই চ্যাটে মাত্র ${summary.memberCount} জন মেম্বারের মেসেজ পাওয়া গেছে। বকবক মিটার বানাতে কমপক্ষে ২ জন মেম্বার থাকতে হবে।`,
      },
    };
  }

  const awards = generateAwards(summary);
  return {
    result: {
      summary,
      awards,
      sourceLabel,
    },
  };
}

function fallbackCopyText(text: string): boolean {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

async function copyShareText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopyText(text);
    }
  }
  return fallbackCopyText(text);
}

function triggerPngDownload(dataUrl: string, awardId: string) {
  const link = document.createElement("a");
  link.download = `bokbok-meter-${awardId}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export default function App() {
  const [wrapped, setWrapped] = useState<WrappedResult | null>(null);
  const [variationSeed, setVariationSeed] = useState(0);
  const [error, setError] = useState<AppError | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hideNames, setHideNames] = useState(false);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [exportTarget, setExportTarget] = useState<ExportTarget | null>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!exportTarget) return;

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(async () => {
        const node = exportNodeRef.current;
        if (cancelled || !node) return;

        try {
          if (document.fonts?.ready) {
            await document.fonts.ready;
          }

          const dataUrl = await toPng(node, {
            width: 540,
            height: 675,
            pixelRatio: 2,
            cacheBust: true,
          });

          if (cancelled) return;

          if (exportTarget.mode === "download") {
            triggerPngDownload(dataUrl, exportTarget.award.id);
            showToast("কার্ড PNG ডাউনলোড হয়েছে!");
          } else {
            const { award, maskedWinner, hideNames: isMasked } = exportTarget;
            const shareTitleBn = isMasked ? award.neutralTitleBn : award.titleBn;
            const shareTitleEn = isMasked ? award.neutralTitleEn : award.titleEn;
            const shareLineBn = isMasked ? award.neutralFunnyLineBn : award.funnyLineBn;
            const title = `${shareTitleBn} — BokBok Meter (বকবক মিটার)`;
            const text = `${shareTitleBn} (${shareTitleEn})\nবিজয়ী: ${maskedWinner} (${award.value})\n"${shareLineBn}"\n\nতোমাদের গ্রুপের বকবক মিটার দেখো:`;
            const url = window.location.href;

            let shared = false;
            if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
              try {
                const blob = dataUrlToBlob(dataUrl);
                const file = new File([blob], `bokbok-meter-${award.id}.png`, {
                  type: "image/png",
                });
                if (
                  typeof navigator.canShare === "function" &&
                  navigator.canShare({ files: [file] })
                ) {
                  await navigator.share({ files: [file], title, text });
                  shared = true;
                } else {
                  await navigator.share({ title, text, url });
                  shared = true;
                }
              } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                  return;
                }
              }
            }

            if (shared) {
              showToast("শেয়ার করা হয়েছে!");
            } else {
              triggerPngDownload(dataUrl, award.id);
              const copied = await copyShareText(`${text} ${url}`);
              showToast(
                copied
                  ? "PNG ডাউনলোড ও শেয়ার লিংক কপি হয়েছে!"
                  : "PNG ডাউনলোড হয়েছে—এবার গ্রুপে শেয়ার করো!"
              );
            }
          }
        } catch {
          if (!cancelled) {
            showToast("PNG তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করো।");
          }
        } finally {
          if (!cancelled) {
            setDownloadingId(null);
            setExportTarget(null);
          }
        }
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [exportTarget]);

  const nameMaskMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!wrapped) return map;
    wrapped.summary.members.forEach((member, idx) => {
      map.set(member.name, `Member ${idx + 1}`);
    });
    return map;
  }, [wrapped]);

  const maskName = (name: string): string => {
    if (!hideNames) return name;
    return nameMaskMap.get(name) ?? name;
  };

  const handleDemoClick = () => {
    setError(null);
    setHideNames(false);
    setVariationSeed(0);
    const outcome = validateAndParseChat(SAMPLE_CHAT, "Demo Group (6 Friends)");
    if ("error" in outcome) {
      setError(outcome.error);
      return;
    }
    setWrapped(outcome.result);
  };

  const handleFileSelected = async (file: File) => {
    setError(null);
    const lowerName = file.name.toLowerCase();
    const mime = file.type.toLowerCase();

    if (
      lowerName.endsWith(".zip") ||
      mime === "application/zip" ||
      mime === "application/x-zip-compressed"
    ) {
      setError({
        title: ".zip ফাইল সরাসরি চলবে না",
        message:
          "iPhone/WhatsApp অনেক সময় .zip ফাইল দেয়। আগে ফাইলটি unzip করে ভেতরের _chat.txt (বা .txt) ফাইলটি আপলোড করো।",
      });
      return;
    }

    const hasTxtExt = lowerName.endsWith(".txt");
    const isTextMime = mime === "" || mime.startsWith("text/");
    if (!hasTxtExt || !isTextMime) {
      setError({
        title: "ভুল ফাইল টাইপ (Wrong file type)",
        message: "শুধুমাত্র WhatsApp-এর .txt চ্যাট ফাইল আপলোড করা যাবে।",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const text = await file.text();
      const outcome = validateAndParseChat(text, file.name);
      if ("error" in outcome) {
        setError(outcome.error);
      } else {
        setHideNames(false);
        setVariationSeed(0);
        setWrapped(outcome.result);
      }
    } catch {
      setError({
        title: "ফাইল পড়া যায়নি",
        message: "ফাইলটি পড়তে সমস্যা হয়েছে। আবার চেষ্টা করো অথবা Demo দেখো।",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadCard = (card: AwardCard, index: number) => {
    if (!wrapped || downloadingId !== null) return;
    setDownloadingId(card.id);
    setExportTarget({
      award: card,
      maskedWinner: maskName(card.winner),
      hideNames,
      index,
      total: wrapped.awards.length,
      mode: "download",
    });
  };

  const handleShareCard = (card: AwardCard, index: number) => {
    if (!wrapped || downloadingId !== null) return;
    setDownloadingId(card.id);
    setExportTarget({
      award: card,
      maskedWinner: maskName(card.winner),
      hideNames,
      index,
      total: wrapped.awards.length,
      mode: "share",
    });
  };

  const handleRegenerateAwards = () => {
    if (!wrapped) return;
    const nextSeed = variationSeed + 1;
    setVariationSeed(nextSeed);
    setWrapped({
      ...wrapped,
      awards: generateAwards(wrapped.summary, nextSeed),
    });
    showToast("নতুন কার্ড ও টাইটেল তৈরি হয়েছে!");
  };

  const handleToggleHideNames = () => {
    setHideNames((prev) => {
      const next = !prev;
      showToast(next ? "নাম লুকানো হয়েছে (Member 1, 2...)" : "আসল নাম দেখানো হচ্ছে");
      return next;
    });
  };

  const handleReset = () => {
    setWrapped(null);
    setVariationSeed(0);
    setError(null);
    setHideNames(false);
    setDownloadingId(null);
    setExportTarget(null);
  };

  return (
    <>
      {!wrapped ? (
        <HomeView
          onFileSelected={handleFileSelected}
          onDemoClick={handleDemoClick}
          error={error}
          onClearError={() => setError(null)}
          isProcessing={isProcessing}
        />
      ) : (
        <ResultView
          summary={wrapped.summary}
          awards={wrapped.awards}
          sourceLabel={wrapped.sourceLabel}
          hideNames={hideNames}
          variationSeed={variationSeed}
          onToggleHideNames={handleToggleHideNames}
          onRegenerateAwards={handleRegenerateAwards}
          onReset={handleReset}
          maskName={maskName}
          onDownloadCard={handleDownloadCard}
          onShareCard={handleShareCard}
          downloadingId={downloadingId}
        />
      )}

      {exportTarget ? <ExportCardNode target={exportTarget} nodeRef={exportNodeRef} /> : null}
      <ToastBanner message={toastMessage} />
    </>
  );
}
