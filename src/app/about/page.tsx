import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-20">
        <Link
          href="/"
          className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
        >
          &larr; Back
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 mt-8">About</h1>

        <div className="mt-8 space-y-6 text-sm text-slate-600 leading-relaxed">
          <p>
            Auxerta is a tier-based professional network built around intent,
            not resumes. Organizations, talent, and investors each operate in
            their own layer — visible to the right people at the right time.
          </p>
          <p>
            No endorsements. No skill assessments. No feed algorithms optimized
            for engagement. Connections happen when both sides express interest.
          </p>
          <p>
            The platform is currently in early development.
          </p>
        </div>
      </div>
    </div>
  );
}
