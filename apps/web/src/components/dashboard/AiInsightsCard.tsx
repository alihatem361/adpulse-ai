"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, TrendingDown, TrendingUp, WandSparkles } from "lucide-react";
import type { Campaign } from "@/types/campaign";

type AiInsightsCardProps = { campaigns: Campaign[] };

export function AiInsightsCard({ campaigns }: AiInsightsCardProps) {
  const [response, setResponse] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const bestCampaign = campaigns.reduce<Campaign | undefined>(
    (best, campaign) =>
      !best || campaign.revenue / Math.max(campaign.spend, 1) >
        best.revenue / Math.max(best.spend, 1)
        ? campaign
        : best,
    undefined,
  );

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  function generateInsight() {
    if (timer.current) clearInterval(timer.current);
    const insight = bestCampaign
      ? `الحملة الأعلى عائداً هي «${bestCampaign.name}». حققت ${(
          bestCampaign.revenue / Math.max(bestCampaign.spend, 1)
        ).toFixed(1)}x من العائد على الإنفاق. جرّب زيادة ميزانيتها اليومية تدريجياً بنسبة 10%، مع متابعة تكلفة التحويل خلال الأيام الثلاثة القادمة.`
      : "أضف حملة جديدة لتبدأ في الحصول على توصيات ذكية.";
    const words = insight.split(" ");
    let wordIndex = 0;
    setResponse("");
    setIsStreaming(true);
    timer.current = setInterval(() => {
      wordIndex += 1;
      setResponse(words.slice(0, wordIndex).join(" "));
      if (wordIndex >= words.length) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setIsStreaming(false);
      }
    }, 48);
  }

  return (
    <section className="rounded-2xl border border-[#3A2D55] bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.12),transparent_58%),#15121D] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-[#231A36] text-[#C4B5FD]">
            <Sparkles aria-hidden="true" size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#E4E4FF]">
              رؤى الذكاء الاصطناعي
            </h2>
            <p className="mt-1 text-[10px] text-[#A78BFA]">
              توصيات مبنية على بيانات حملاتك
            </p>
          </div>
        </div>
        <span className="rounded-full border border-violet-900/70 bg-violet-950/40 px-2.5 py-1 text-[9px] font-semibold text-violet-300">
          Gemini AI
        </span>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        <Insight
          icon={TrendingUp}
          title="فرصة نمو"
          copy="زيادة ميزانية أفضل حملة تدريجياً."
          color="text-emerald-300"
        />
        <Insight
          icon={TrendingDown}
          title="تقليل الهدر"
          copy="راجع تكلفة النقرة في حملات TikTok."
          color="text-amber-300"
        />
        <Insight
          icon={Sparkles}
          title="توقع الأسبوع"
          copy="نمو متوقع في التحويلات بنسبة 24%."
          color="text-violet-300"
        />
      </div>

      <div className="mt-3 rounded-xl border border-[#3A2D55]/80 bg-[#100E16]/70 p-3">
        {response ? (
          <p aria-live="polite" className="text-xs leading-6 text-[#D4D4D8]">
            {response}
            {isStreaming && (
              <span className="ms-1 animate-pulse text-[#8B5CF6]">▍</span>
            )}
          </p>
        ) : (
          <p className="text-xs leading-6 text-[#A1A1AA]">
            احصل على خطة مختصرة لتحسين الإنفاق والعائد على حملاتك.
          </p>
        )}
      </div>

      <button
        className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-[#51406F] bg-[#231A36] px-3 text-xs font-semibold text-[#D8CCFF] transition hover:bg-[#302449] disabled:opacity-60"
        disabled={isStreaming}
        onClick={generateInsight}
        type="button"
      >
        <WandSparkles aria-hidden="true" size={14} />
        {isStreaming ? "جارٍ توليد التحليل..." : "توليد تحليل جديد ✨"}
      </button>
    </section>
  );
}

function Insight({
  icon: Icon,
  title,
  copy,
  color,
}: {
  icon: typeof TrendingUp;
  title: string;
  copy: string;
  color: string;
}) {
  return (
    <article className="rounded-xl border border-[#2A2634] bg-[#100E16]/75 p-3">
      <div className="flex items-center gap-2">
        <Icon aria-hidden="true" className={color} size={14} />
        <h3 className="text-[11px] font-semibold text-[#E4E4E7]">{title}</h3>
      </div>
      <p className="mt-2 text-[10px] leading-5 text-[#A1A1AA]">{copy}</p>
    </article>
  );
}
