import Link from "next/link";
import NavBar from "@/components/NavBar";

export default function Home() {
  return (
    <main>
      <NavBar
        right={
          <Link href="/login" className="text-sm font-medium text-slate-500 hover:text-slate-800">
            Log in
          </Link>
        }
      />

      {/* Recruiter-first: the hiring side gets value with nobody else on the platform,
          and each recruiter brings their own candidates through their intake link. */}
      <section className="max-w-3xl mx-auto px-6 pt-16 pb-14 text-center">
        <span className="inline-block mb-5 text-xs font-medium px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-100">
          Free while we&apos;re testing
        </span>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900">
          Screen a stack of resumes in an afternoon.
        </h1>
        <p className="mt-4 text-lg text-slate-500 max-w-xl mx-auto">
          Upload the resumes you already have. Each one becomes an interactive profile, scored against your open
          roles and routed to the best fit. You make every call.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link href="/login" className="btn-primary">
            Start screening — free
          </Link>
          <span className="text-sm text-slate-400">No credit card. Takes about a minute to set up.</span>
        </div>

        <div className="mt-16 grid sm:grid-cols-3 gap-6 text-left">
          <Step number="1" title="Add your open role">
            Paste the requirement as you&apos;d write it to a colleague. No forms to configure.
          </Step>
          <Step number="2" title="Drop in the resumes">
            PDF, DOCX or TXT, as many at once as you like. Each is profiled and ranked against your roles.
          </Step>
          <Step number="3" title="Decide in a couple of clicks">
            Read the real work, not another PDF. Accept, interview or pass — and the candidate gets told.
          </Step>
        </div>

        <div className="mt-16 grid sm:grid-cols-3 gap-6 text-left">
          <Feature icon="📄" title="Real work, not PDFs">
            Skills, projects and links become an interactive profile you can question directly.
          </Feature>
          <Feature icon="🎯" title="Ranked, with reasons">
            Every score comes with specific, factual reasons tied to your requirement.
          </Feature>
          <Feature icon="🤝" title="You decide, always">
            AI ranks and flags — every accept, interview and reject stays a human call.
          </Feature>
        </div>

        {/* Secondary path. Candidates still matter, but sending them here before recruiters
            are active means nobody opens their profile — so it's an option, not the pitch. */}
        <div className="mt-20 card p-6 text-left sm:flex items-center justify-between gap-6">
          <div>
            <h2 className="font-semibold text-slate-900">Looking for a job instead?</h2>
            <p className="mt-1 text-sm text-slate-500 max-w-md">
              Turn your resume into one interactive link you can send to any employer — and see when they open it.
              No account needed.
            </p>
          </div>
          <Link
            href="/candidate"
            className="mt-4 sm:mt-0 shrink-0 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Build my profile →
          </Link>
        </div>

        <p className="mt-10 text-xs text-slate-400 max-w-lg mx-auto">
          An early version, free to use while we find out what hiring teams actually need. Only upload resumes
          you&apos;re authorized to process.
        </p>
      </section>
    </main>
  );
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="w-7 h-7 rounded-full bg-brand-50 text-brand-700 border border-brand-100 grid place-items-center text-xs font-semibold mb-2">
        {number}
      </div>
      <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{children}</p>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xl mb-2">{icon}</div>
      <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{children}</p>
    </div>
  );
}
