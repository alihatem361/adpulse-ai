"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpLeft,
  Eye,
  EyeOff,
  Lightbulb,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || password.length < 6) {
      setMessage("أدخل بريداً إلكترونياً صالحاً وكلمة مرور من 6 أحرف على الأقل.");
      return;
    }
    router.push("/");
  }

  function enterDemo() {
    router.push("/");
  }

  return (
    <main className="grid min-h-screen bg-[#09090B] lg:grid-cols-2">
      <section className="order-1 flex min-h-screen items-center justify-center px-5 py-10 lg:order-1 lg:px-12">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-[#6366F1] text-sm font-bold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)]">
              A
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-[#FAFAFA]">AdPulse AI</p>
              <p className="mt-0.5 text-[10px] text-[#71717A]">
                منصة إعلانية ذكية
              </p>
            </div>
            <span className="rounded-full border border-[#27272A] bg-[#121216] px-2.5 py-1 text-[10px] font-semibold text-[#A5B4FC]">
              AdTech
            </span>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-bold leading-relaxed text-white">
              تسجيل الدخول إلى لوحة التحكم
            </h1>
            <p className="mt-2 text-sm leading-7 text-[#A1A1AA]">
              أدر حملاتك الإعلانية وحلل الأداء لحظياً بالذكاء الاصطناعي.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
                htmlFor="login-email"
              >
                البريد الإلكتروني (Email)
              </label>
              <input
                autoComplete="email"
                className="h-12 w-full rounded-xl border border-[#27272A] bg-[#101014] px-4 text-sm text-[#E4E4E7] outline-none placeholder:text-[#52525B] focus:border-[#6366F1]"
                id="login-email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ali@adpulse.ai"
                required
                type="email"
                value={email}
              />
            </div>

            <div>
              <label
                className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
                htmlFor="login-password"
              >
                كلمة المرور (Password)
              </label>
              <div className="relative">
                <input
                  autoComplete="current-password"
                  className="h-12 w-full rounded-xl border border-[#27272A] bg-[#101014] px-4 ps-12 text-sm text-[#E4E4E7] outline-none placeholder:text-[#52525B] focus:border-[#6366F1]"
                  id="login-password"
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute start-3 top-1/2 -translate-y-1/2 text-[#71717A] transition hover:text-[#D4D4D8]"
                  onClick={() => setShowPassword((value) => !value)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D4D4D8]">
                <input
                  checked={remember}
                  className="size-4 accent-[#6366F1]"
                  onChange={(event) => setRemember(event.target.checked)}
                  type="checkbox"
                />
                تذكرني
              </label>
              <button
                className="text-xs font-medium text-[#A5B4FC] hover:text-[#C7D2FE]"
                onClick={() => setMessage("تواصل مع مسؤول مساحة العمل لإعادة تعيين كلمة المرور.")}
                type="button"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {message && (
              <p aria-live="polite" className="text-xs text-amber-300" role="alert">
                {message}
              </p>
            )}

            <button
              className="h-12 w-full rounded-xl bg-[#6366F1] text-sm font-bold text-white shadow-[0_8px_20px_rgba(99,102,241,0.18)] transition hover:bg-[#7779F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              type="submit"
            >
              تسجيل الدخول
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#27272A]" />
            <span className="text-[10px] text-[#71717A]">أو المتابعة باستخدام</span>
            <span className="h-px flex-1 bg-[#27272A]" />
          </div>

          <button
            className="h-11 w-full rounded-xl border border-[#27272A] bg-[#121216] text-xs font-semibold text-[#E4E4E7] transition hover:bg-[#1A1A22]"
            onClick={() =>
              setMessage("تسجيل الدخول بحساب Google غير متاح في النسخة التجريبية.")
            }
            type="button"
          >
            <span className="me-2 font-bold text-[#A5B4FC]">G</span>
            الدخول بحساب Google
          </button>
          <button
            className="mt-3 h-11 w-full rounded-xl border border-[#3A2D55] bg-[#17131F] text-xs font-semibold text-[#D8CCFF] transition hover:bg-[#231A36]"
            onClick={enterDemo}
            type="button"
          >
            دخول تجريبي فوري (Demo Mode)
          </button>
        </div>
      </section>

      <section className="relative order-2 hidden min-h-screen overflow-hidden border-e border-[#27272A] bg-[radial-gradient(ellipse_at_22%_28%,rgba(99,102,241,0.24),transparent_38%),radial-gradient(ellipse_at_80%_68%,rgba(139,92,246,0.17),transparent_35%),#0D0D14] px-10 py-12 lg:order-2 lg:flex lg:flex-col lg:justify-between lg:px-16">
        <div className="absolute -start-16 top-28 size-[360px] rounded-full bg-[#6366F1]/10 blur-3xl" />
        <div className="absolute -end-10 bottom-24 size-[280px] rounded-full bg-[#8B5CF6]/10 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#37376A] bg-[#1C1C37]/70 px-3 py-1.5 text-[10px] font-semibold text-[#C7C7FF]">
            <Sparkles aria-hidden="true" size={13} />
            منصة إعلانات أكثر ذكاءً
          </div>
          <h2 className="mt-7 max-w-lg text-4xl font-bold leading-[1.4] text-white">
            بياناتك الإعلانية،
            <span className="block bg-gradient-to-l from-[#A78BFA] to-[#8183FF] bg-clip-text text-transparent">
              بصورة أوضح.
            </span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#A1A1AA]">
            تابع الأداء لحظياً واتخذ قرارات أفضل مع تحليلات الذكاء الاصطناعي.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[470px] space-y-3">
          <article className="rounded-2xl border border-[#27272A] bg-[#121216]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.38)] backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-950/60 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-300">
                <span className="size-1.5 animate-pulse rounded-full bg-[#10B981]" />
                SSE · مباشر
              </span>
              <span className="text-xs text-[#A1A1AA]">العائد على الإنفاق</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <span className="text-xs font-semibold text-emerald-300">+18.4%</span>
              <p className="text-4xl font-bold tabular-nums text-white">4.8x</p>
            </div>
            <div className="mt-4 flex h-14 items-end gap-2" aria-hidden="true">
              {[34, 48, 41, 66, 57, 78, 70, 92, 82, 100, 88, 112].map(
                (height, index) => (
                  <span
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-[#6366F1]/30 to-[#8B5CF6]"
                    key={index}
                    style={{ height: `${height / 1.15}px` }}
                  />
                ),
              )}
            </div>
          </article>

          <article className="rounded-2xl border border-[#3A2D55] bg-[#15121D]/95 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-[#231A36] text-violet-300">
                <Lightbulb aria-hidden="true" size={15} />
              </span>
              <p className="text-xs font-bold text-[#E4E4FF]">
                رؤية ذكية من Gemini
              </p>
            </div>
            <p className="mt-3 text-xs leading-6 text-[#A1A1AA]">
              الحملة الأفضل أداءً تحقق عائداً 5.2x. فكّر في زيادة ميزانيتها اليومية
              بنسبة 12%.
            </p>
          </article>
          <div className="flex items-center justify-between px-1 text-[10px] text-[#71717A]">
            <span>قرارات مدعومة بالبيانات</span>
            <span className="inline-flex items-center gap-1">
              استكشف التحليلات <ArrowUpLeft aria-hidden="true" size={12} />
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
