"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ArrowUp,
  BarChart3,
  Sparkles,
  TriangleAlert,
  TrendingUp,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
};

const suggestedPrompts = [
  "حلل الإنفاق حسب المنصة",
  "ما أفضل حملة هذا الأسبوع؟",
  "اقترح توزيعاً أفضل للميزانية",
];

const auditCards = [
  {
    title: "تحسين الميزانية",
    description: "توفير متوقع 18% عند إعادة توزيع ميزانية Google.",
    label: "توصية",
    icon: TrendingUp,
    tone: "border-violet-900/60 bg-violet-950/20 text-violet-300",
  },
  {
    title: "اكتشاف الهدر",
    description: "حملة TikTok تجاوزت حد تكلفة النقرة المستهدف.",
    label: "تنبيه",
    icon: TriangleAlert,
    tone: "border-amber-900/60 bg-amber-950/20 text-amber-300",
  },
  {
    title: "توقعات الأسبوع القادم",
    description: "نمو متوقع في التحويلات بنسبة +24%.",
    label: "توقع",
    icon: BarChart3,
    tone: "border-indigo-900/60 bg-indigo-950/20 text-indigo-300",
  },
];

function createAnalysis(prompt: string) {
  return `تحليل آخر 7 أيام بناءً على طلبك: «${prompt}»

**الملخص**
ارتفع عائد حملات Meta مع استقرار الإنفاق. الحملة A هي الأفضل أداءً حالياً.

• زِد ميزانية الحملة A تدريجياً بنسبة 10% مع مراقبة تكلفة التحويل.
• خفّض إنفاق المجموعة B بنسبة 15% ووجّه الفرق إلى الجمهور الأعلى تفاعلاً.
• اختبر الشرائح الجديدة لمدة 3 أيام قبل اعتماد التوزيع النهائي.

| الحملة | الإنفاق | ROAS |
| حملة A | 4,800 ج.م | 5.2x |
| حملة B | 6,200 ج.م | 3.1x |

سأتابع أثر التغييرات وأحدّث التوصيات مع وصول بيانات جديدة.`;
}

function AuditSummaryCards() {
  return (
    <div className="space-y-3">
      {auditCards.map(({ title, description, label, icon: Icon, tone }) => (
        <article
          className={`rounded-2xl border bg-[#121216] p-4 ${tone}`}
          key={title}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-black/20">
                <Icon aria-hidden="true" size={16} />
              </span>
              <h3 className="text-xs font-bold text-[#E4E4E7]">{title}</h3>
            </div>
            <span className="rounded-full bg-black/20 px-2 py-1 text-[9px] font-semibold">
              {label}
            </span>
          </div>
          <p className="mt-3 text-xs leading-6 text-[#A1A1AA]">{description}</p>
        </article>
      ))}
    </div>
  );
}

function AIInsightsContent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "مرحباً! أنا المحلل الذكي لحملاتك. اسألني عن الأداء أو اختر أحد الاقتراحات لبدء التحليل.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const endOfMessages = useRef<HTMLDivElement>(null);
  const messagePrefix = useId();
  const messageSequence = useRef(0);

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  function sendPrompt(value: string) {
    const prompt = value.trim();
    if (!prompt || isStreaming) return;

    if (timer.current) clearInterval(timer.current);
    setStreamError("");
    setDraft("");
    setIsStreaming(true);

    const sequence = ++messageSequence.current;
    const userMessage: Message = {
      id: `user-${messagePrefix}-${sequence}`,
      role: "user",
      content: prompt,
    };
    const assistantId = `assistant-${messagePrefix}-${sequence}`;
    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);

    const tokens = createAnalysis(prompt).match(/\S+\s*/g) ?? [];
    let index = 0;
    timer.current = setInterval(() => {
      index += 1;
      const content = tokens.slice(0, index).join("");
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content,
                streaming: index < tokens.length,
              }
            : message,
        ),
      );
      if (index >= tokens.length) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setIsStreaming(false);
      }
    }, 28);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) {
      setStreamError("اكتب سؤالك أولاً.");
      return;
    }
    sendPrompt(draft);
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.7fr)]">
      <aside className="space-y-4">
        <section className="rounded-2xl border border-[#27272A] bg-[#121216] p-4">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles aria-hidden="true" className="text-violet-300" size={16} />
            <h2 className="text-sm font-bold text-[#E4E4E7]">أسئلة مقترحة</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <button
                className="rounded-lg border border-[#3A2D55] bg-[#17131F] px-3 py-2 text-start text-[10px] text-[#D8CCFF] transition hover:bg-[#231A36] disabled:opacity-50"
                disabled={isStreaming}
                key={prompt}
                onClick={() => sendPrompt(prompt)}
                type="button"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
        <AuditSummaryCards />
      </aside>

      <section className="flex min-h-[720px] flex-col overflow-hidden rounded-2xl border border-[#3A2D55] bg-[#121216] shadow-[0_0_36px_rgba(139,92,246,0.06)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#27272A] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-bold text-[#E4E4E7]">
              محادثة تحليلية مباشرة مع بيانات العميل
            </h2>
            <p className="mt-1 text-[10px] text-[#71717A]">
              جلسة خاصة بمساحة العمل الحالية
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-violet-900/60 bg-violet-950/30 px-2.5 py-1.5 text-[9px] font-semibold text-violet-300">
            <span className="size-1.5 animate-pulse rounded-full bg-[#8B5CF6]" />
            Web Streams API · Live
          </span>
        </div>

        <div
          aria-live="polite"
          className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5"
          role="log"
        >
          {messages.map((message) => (
            <article
              className={`flex ${message.role === "user" ? "justify-start" : "justify-end"}`}
              key={message.id}
            >
              <div
                className={`max-w-[92%] rounded-2xl border p-4 sm:max-w-[88%] ${
                  message.role === "user"
                    ? "border-[#37376A] bg-[#1C1C37] text-[#F4F4F5]"
                    : "border-[#51406F] bg-[#15131C] text-[#D4D4D8]"
                }`}
              >
                <p className="mb-2 text-[10px] font-semibold text-[#A5B4FC]">
                  {message.role === "user" ? "أنت · الآن" : "Gemini AI · المحلل الذكي"}
                </p>
                <p className="whitespace-pre-wrap text-xs leading-6">
                  {message.content}
                  {message.streaming && (
                    <span className="ms-1 animate-pulse text-[#8B5CF6]">▍</span>
                  )}
                </p>
              </div>
            </article>
          ))}
          <div ref={endOfMessages} />
        </div>

        <div className="border-t border-[#27272A] p-3 sm:p-4">
          {streamError && (
            <p className="mb-2 text-[10px] text-rose-300" role="alert">
              {streamError}
            </p>
          )}
          <form
            className="flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#101014] p-2"
            onSubmit={handleSubmit}
          >
            <button
              aria-label="إرسال الرسالة"
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#8B5CF6] text-white transition hover:bg-violet-500 disabled:opacity-50"
              disabled={isStreaming || !draft.trim()}
              type="submit"
            >
              <ArrowUp aria-hidden="true" size={18} />
            </button>
            <label className="sr-only" htmlFor="ai-prompt">
              اسأل Gemini عن حملة أو ميزانية أو شريحة جمهور
            </label>
            <input
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs text-[#E4E4E7] outline-none placeholder:text-[#71717A]"
              id="ai-prompt"
              onChange={(event) => setDraft(event.target.value)}
              placeholder="اسأل Gemini عن أي حملة، ميزانية، أو شريحة جمهور..."
              value={draft}
            />
          </form>
        </div>
      </section>
    </div>
  );
}

export default function AIInsightsPage() {
  return (
    <DashboardShell title="المحلل الذكي للحملات (Gemini AI)">
      <AIInsightsContent />
    </DashboardShell>
  );
}
