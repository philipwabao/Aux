import { RotatingText } from "./rotating-text";
import { SignupForm } from "@/components/signup-form";

export default function Home() {
  return (
    <>
    <main className="min-h-screen flex flex-col lg:flex-row">
      {/* Left: Branding */}
      <div className="lg:w-1/2 lg:min-h-screen flex flex-col items-center justify-center p-8 lg:p-16">
        {/* Robot face — dark visor with pill bars */}
        <div className="mb-8 flex items-center justify-center rounded-3xl bg-slate-900 px-8 py-6">
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-12 rounded-full bg-cyan-400" />
            <div className="w-4 h-12 rounded-full bg-blue-500" />
            <div className="w-4 h-12 rounded-full bg-purple-500" />
          </div>
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 text-center">
          Auxerta Social
        </h1>
        <p className="mt-4 text-lg text-slate-500 text-center max-w-md">
          Join the <RotatingText />
        </p>
      </div>

      {/* Right: Sign Up Form */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <SignupForm />
      </div>
    </main>

      {/* What is it */}
      <section className="w-full bg-slate-900 text-white overflow-hidden">
        <div className="max-w-5xl mx-auto px-8 py-28">
          {/* Intro */}
          <div className="text-center mb-20 max-w-2xl mx-auto">
            <p className="text-sm font-medium tracking-widest uppercase text-slate-500 mb-4">
              What is Auxerta Social?
            </p>
            <h3 className="text-3xl lg:text-4xl font-bold tracking-tight mb-6">
              Connecting the people who move industries forward.
            </h3>
            <p className="text-slate-400 leading-relaxed">
              Organizations showcase. Talent gets discovered.
              Investors move unseen. Same room — different access.
            </p>
          </div>

          {/* Three tiers */}
          <div className="text-center mb-12">
            <h4 className="text-sm font-medium tracking-widest uppercase text-slate-500">
              Three tiers
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            {/* Organizations */}
            <div className="group rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-800/80 to-slate-900 p-8 hover:border-cyan-400/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-8 rounded-full bg-cyan-400" />
                <h4 className="font-semibold text-lg">Organizations</h4>
              </div>
              <p className="text-xs text-slate-500 mb-6">Visible to everyone</p>
              <p className="text-sm text-slate-400 mb-6">
                You&apos;re building or you&apos;re part of one. Represent your org.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Founders</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">For-profits</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Non-profits</span>
              </div>
            </div>

            {/* Talent */}
            <div className="group rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-800/80 to-slate-900 p-8 hover:border-blue-500/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-8 rounded-full bg-blue-500" />
                <h4 className="font-semibold text-lg">Talent</h4>
              </div>
              <p className="text-xs text-slate-500 mb-6">Visible to everyone</p>
              <p className="text-sm text-slate-400 mb-6">
                Looking for your next opportunity. Get discovered.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Engineers</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Researchers</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Professionals</span>
              </div>
            </div>

            {/* Investors */}
            <div className="group rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-800/80 to-slate-900 p-8 hover:border-purple-500/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-8 rounded-full bg-purple-500" />
                <h4 className="font-semibold text-lg">Investors</h4>
              </div>
              <p className="text-xs text-purple-400/70 mb-6">Hidden — visible to no one</p>
              <p className="text-sm text-slate-400 mb-6">
                Browse talent and organizations. On your terms.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">VCs</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Family Offices</span>
                <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-500">Angels</span>
              </div>
            </div>
          </div>

          {/* Approval */}
          <div className="max-w-2xl mx-auto border-t border-slate-800 pt-16 text-center">
            <p className="text-sm font-medium tracking-widest uppercase text-slate-500 mb-4">
              Verified access
            </p>
            <h4 className="text-2xl font-bold tracking-tight mb-4">
              Switch tiers anytime. With approval.
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed mb-8">
              Choose your tier after you join. Want to switch later? No problem —
              submit a request and our AI screens it first, then a human
              reviewer makes the final call. Approval takes 3–7 business days.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Choose your tier</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>AI screens your request</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span>Human approves in 3–7 days</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-slate-50">
        <div className="max-w-5xl mx-auto px-8 py-12 flex flex-col items-center gap-4 md:flex-row md:justify-between md:gap-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-5 rounded-full bg-cyan-400" />
              <div className="w-1.5 h-5 rounded-full bg-blue-500" />
              <div className="w-1.5 h-5 rounded-full bg-purple-500" />
            </div>
            <span className="text-lg font-bold text-slate-900">Auxerta Social</span>
          </div>
          <p className="text-sm text-slate-400 text-center">
            Where organizations, talent, and capital connect differently.
          </p>
          <div className="flex items-center gap-6">
            <a href="/about" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
              About
            </a>
            <a href="/privacy" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
              Privacy
            </a>
            <a href="/terms" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
              Terms
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
