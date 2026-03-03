import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-20">
        <Link
          href="/"
          className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
        >
          &larr; Back
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 mt-8">Terms</h1>

        <div className="mt-8 space-y-6 text-sm text-slate-600 leading-relaxed">
          <p>
            By using Auxerta, you agree to provide accurate information during
            verification and to use the platform in good faith.
          </p>
          <p>
            Content you post is yours. Auxerta does not claim ownership of
            user-generated content. You grant the platform a license to display
            it within the service.
          </p>
          <p>
            Accounts that misrepresent identity, tier, or intent may be
            suspended.
          </p>
          <p>
            Full terms of service will be published before public launch.
          </p>
        </div>
      </div>
    </div>
  );
}
