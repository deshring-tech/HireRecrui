"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import NavBar from "@/components/NavBar";
import CandidateWizard from "@/components/CandidateWizard";

export default function CandidatePage() {
  return (
    <Suspense
      fallback={
        <main>
          <NavBar />
          <p className="text-center text-slate-400 text-sm mt-10">Loading...</p>
        </main>
      }
    >
      <CandidateEntry />
    </Suspense>
  );
}

function CandidateEntry() {
  const searchParams = useSearchParams();
  const recruiterId = searchParams.get("r") || "";
  const jobId = searchParams.get("job") || "";

  const [ctx, setCtx] = useState<{
    valid: boolean;
    recruiterName?: string;
    job?: { id: string; title: string; salaryRange?: string } | null;
  } | null>(null);

  useEffect(() => {
    // No recruiter link → self-serve mode (candidate builds a free-floating profile).
    if (!recruiterId) {
      setCtx({ valid: false });
      return;
    }
    fetch(`/api/public/intake?r=${recruiterId}&job=${jobId}`)
      .then((r) => r.json())
      .then(setCtx)
      .catch(() => setCtx({ valid: false }));
  }, [recruiterId, jobId]);

  // Self-serve: someone arrived at /candidate with no ?r= at all.
  const selfServe = !recruiterId;

  return (
    <main>
      <NavBar />
      <section className="max-w-2xl mx-auto px-6 pb-24">
        {ctx === null && <p className="text-slate-400 text-sm">Loading...</p>}

        {/* Only warn when a recruiter link was provided but is invalid. */}
        {ctx && !ctx.valid && !selfServe && (
          <div className="text-sm bg-amber-50 text-amber-700 border border-amber-100 rounded-xl px-4 py-3">
            This intake link isn't tied to a valid recruiter. You can still build your profile below and share it
            yourself.
          </div>
        )}

        {/* Someone arriving cold (from the home page, or off a dead recruiter link)
            needs to know what they're about to get before filling in a form. */}
        {ctx && (selfServe || !ctx.valid) && <SelfServeIntro />}

        {/* Self-serve mode: build a shareable profile with no recruiter. */}
        {ctx && selfServe && <CandidateWizard mode="create" />}

        {/* Recruiter-collected mode. */}
        {ctx && !selfServe && ctx.valid && (
          <CandidateWizard
            mode="create"
            recruiterId={recruiterId}
            jobId={ctx.job?.id}
            recruiterName={ctx.recruiterName}
            jobTitle={ctx.job?.title}
            salaryRange={ctx.job?.salaryRange}
          />
        )}

        {/* Recruiter link present but invalid → still let them self-serve. */}
        {ctx && !selfServe && !ctx.valid && <CandidateWizard mode="create" />}
      </section>
    </main>
  );
}

function SelfServeIntro() {
  return (
    <div className="mb-10">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
        Turn your resume into one interactive link.
      </h1>
      <p className="mt-2 text-slate-500">
        Send it to any employer instead of another PDF — and see when someone opens it. No account needed, and
        it&apos;s free.
      </p>

      <div className="mt-6 grid sm:grid-cols-3 gap-4">
        <IntroStep number="1" title="Paste or upload your resume">
          PDF, DOCX or plain text. We pull out your skills and experience.
        </IntroStep>
        <IntroStep number="2" title="Add your projects">
          Links, screenshots or docs — the work a resume can&apos;t show.
        </IntroStep>
        <IntroStep number="3" title="Share your link">
          Employers can ask it questions about your experience and get answers from your profile.
        </IntroStep>
      </div>

      <p className="mt-6 text-xs text-slate-400">
        You&apos;ll also get a private link to edit or delete your profile at any time. Keep it — it&apos;s the only
        way back in.
      </p>
    </div>
  );
}

function IntroStep({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="w-7 h-7 rounded-full bg-brand-50 text-brand-700 border border-brand-100 grid place-items-center text-xs font-semibold mb-2">
        {number}
      </div>
      <h2 className="font-semibold text-slate-800 text-sm">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{children}</p>
    </div>
  );
}
