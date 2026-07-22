"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { posthog } from "@/lib/posthog-client";
import { isValidEmail } from "@/lib/email";

type SignupState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "error"; message: string }
  | { phase: "new"; count: number }
  | { phase: "duplicate" };

export default function Home() {
  const [email, setEmail] = useState("");
  const [signup, setSignup] = useState<SignupState>({ phase: "idle" });

  useEffect(() => {
    posthog.capture("waitlist_page_viewed");
  }, []);

  function handleCtaClick() {
    posthog.capture("waitlist_cta_clicked");
    document.getElementById("signup")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!isValidEmail(email)) {
      posthog.capture("waitlist_email_invalid");
      setSignup({ phase: "error", message: "Enter a valid email address." });
      return;
    }

    setSignup({ phase: "submitting" });

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        posthog.capture("waitlist_signup_failed", { status_code: res.status });
        setSignup({
          phase: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }

      if (data.status === "duplicate") {
        posthog.identify(email, { email });
        posthog.capture("waitlist_duplicate_joined");
        setSignup({ phase: "duplicate" });
      } else {
        posthog.identify(email, { email });
        posthog.capture("waitlist_signup_completed");
        setSignup({ phase: "new", count: data.count });
      }
    } catch {
      posthog.capture("waitlist_signup_failed", { reason: "network_error" });
      setSignup({
        phase: "error",
        message: "Something went wrong. Try again.",
      });
    }
  }

  return (
    <div className="w-full min-h-screen flex flex-col gap-[clamp(16px,3vw,32px)] p-[clamp(16px,4vw,48px)]">
      {/* HERO */}
      <section className="flex flex-wrap overflow-hidden rounded-[28px] bg-[oklch(0.99_0.002_90)] shadow-[0_20px_60px_oklch(0.2_0.01_90_/_0.08)]">
        <div className="flex min-w-[280px] flex-1 basis-[420px] flex-col justify-center gap-6 p-[clamp(32px,5vw,72px)]">
          <div className="flex items-center gap-2.5">
            <div className="h-[26px] w-[26px] rotate-45 rounded-[7px] bg-[oklch(0.55_0.14_255)]" />
            <span className="text-[22px] font-extrabold tracking-[-0.01em]">
              Curio
            </span>
          </div>

          <span className="self-start rounded-full bg-[oklch(0.94_0.03_255)] px-3.5 py-2 text-[12.5px] font-bold tracking-[0.06em] text-[oklch(0.4_0.13_255)] uppercase">
            Waitlist now open
          </span>

          <h1 className="text-[clamp(34px,4.2vw,52px)] leading-[1.08] font-extrabold tracking-[-0.03em] text-wrap-pretty">
            News, distilled into swipes you&apos;ll actually finish.
          </h1>

          <p className="max-w-[460px] text-[clamp(16px,1.6vw,18px)] leading-[1.55] font-medium text-[oklch(0.42_0.01_90)] text-wrap-pretty">
            Curio generates short, swipable newscards on the topics you care
            about — built for people who want to stay informed without the
            scroll.
          </p>

          <button
            onClick={handleCtaClick}
            className="mt-2 cursor-pointer self-start rounded-full bg-[oklch(0.55_0.14_255)] px-[34px] py-[17px] text-[16.5px] font-bold text-[oklch(0.99_0_0)] shadow-[0_8px_24px_oklch(0.55_0.14_255_/_0.3)] transition-[background,box-shadow] hover:bg-[oklch(0.5_0.15_255)] hover:shadow-[0_10px_28px_oklch(0.55_0.14_255_/_0.38)]"
          >
            Join the waitlist
          </button>
        </div>

        <div className="relative min-h-[320px] min-w-[280px] flex-1 basis-[420px]">
          <Image
            src="/hero-image.avif"
            alt=""
            fill
            className="object-cover"
            priority
          />
        </div>
      </section>

      {/* BENEFITS */}
      <section className="flex flex-col items-center gap-12 rounded-[28px] bg-[oklch(0.99_0.002_90)] p-[clamp(40px,5vw,72px)] shadow-[0_20px_60px_oklch(0.2_0.01_90_/_0.06)]">
        <h2 className="text-center text-[clamp(26px,3vw,34px)] font-extrabold tracking-[-0.02em]">
          Why Curio
        </h2>
        <div className="grid w-full max-w-[1100px] grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          <div className="flex flex-col gap-3.5 rounded-[20px] border border-[oklch(0.91_0.005_90)] p-7 px-7 py-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-[oklch(0.94_0.03_255)]">
              <div className="h-4 w-4 rounded-[4px] bg-[oklch(0.55_0.14_255)]" />
            </div>
            <h3 className="text-[19px] font-bold tracking-[-0.01em]">
              Short, verified knowledge
            </h3>
            <p className="text-[15px] leading-[1.55] text-[oklch(0.42_0.01_90)]">
              Every card is fact-checked and distilled down to what actually
              matters — no fluff, no filler.
            </p>
          </div>

          <div className="flex flex-col gap-3.5 rounded-[20px] border border-[oklch(0.91_0.005_90)] p-7 px-7 py-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-[oklch(0.94_0.03_255)]">
              <div className="h-4 w-4 rounded-full bg-[oklch(0.55_0.14_255)]" />
            </div>
            <h3 className="text-[19px] font-bold tracking-[-0.01em]">
              Curated content
            </h3>
            <p className="text-[15px] leading-[1.55] text-[oklch(0.42_0.01_90)]">
              Topics picked and shaped around what you follow, not what&apos;s
              trending everywhere else.
            </p>
          </div>

          <div className="flex flex-col gap-3.5 rounded-[20px] border border-[oklch(0.91_0.005_90)] p-7 px-7 py-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-[oklch(0.94_0.03_255)]">
              <div className="h-[13px] w-[18px] rounded-[3px] bg-[oklch(0.55_0.14_255)]" />
            </div>
            <h3 className="text-[19px] font-bold tracking-[-0.01em]">
              Swipable habit-building form
            </h3>
            <p className="text-[15px] leading-[1.55] text-[oklch(0.42_0.01_90)]">
              A quick, satisfying swipe format that turns catching up into a
              daily habit, not a chore.
            </p>
          </div>
        </div>
      </section>

      {/* SIGNUP */}
      <section
        id="signup"
        className="flex flex-col items-center gap-[18px] rounded-[28px] bg-[#BFE3FA] px-6 py-[clamp(48px,6vw,88px)] shadow-[0_20px_60px_oklch(0.2_0.01_90_/_0.06)]"
      >
        <h2 className="text-center text-[clamp(26px,3vw,34px)] font-extrabold tracking-[-0.02em]">
          Get early access
        </h2>
        <p className="max-w-[420px] text-center text-[15.5px] leading-[1.5] text-[oklch(0.42_0.01_90)]">
          Be first in line when Curio launches. No spam, just a heads-up.
        </p>

        {signup.phase === "new" || signup.phase === "duplicate" ? (
          <p className="mt-3 text-[15.5px] font-bold text-[oklch(0.18_0.005_90)]">
            {signup.phase === "new"
              ? `You're on the list. You are number ${signup.count}.`
              : "You're already on the list."}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-3 flex w-full max-w-[460px] flex-wrap gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="flex-1 basis-[220px] rounded-full border border-[oklch(0.85_0.005_90)] bg-[oklch(0.99_0_0)] px-5 py-[15px] text-[15.5px] outline-none focus:border-[oklch(0.55_0.14_255)]"
            />
            <button
              type="submit"
              disabled={signup.phase === "submitting"}
              className="cursor-pointer rounded-full bg-[oklch(0.18_0.005_90)] px-[30px] py-[15px] text-[15.5px] font-bold whitespace-nowrap text-[oklch(0.99_0_0)] hover:bg-[oklch(0.55_0.14_255)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {signup.phase === "submitting" ? "Submitting…" : "Notify me"}
            </button>
            {signup.phase === "error" && (
              <p className="w-full text-[14px] font-medium text-red-700">
                {signup.message}
              </p>
            )}
          </form>
        )}
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col items-center gap-1 px-2 pt-3 pb-2 text-center">
        <p className="text-[13.5px] font-medium text-[oklch(0.5_0.01_90)]">
          Built in Software Product Management, ISB
        </p>
        <p className="text-[13.5px] font-medium text-[oklch(0.62_0.01_90)]">
          Study Group A9
        </p>
      </footer>
    </div>
  );
}
