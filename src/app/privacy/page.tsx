import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-20">
        <Link
          href="/"
          className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
        >
          &larr; Back
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 mt-8">Privacy</h1>

        <div className="mt-8 space-y-6 text-sm text-slate-600 leading-relaxed">
          <p>
            Auxerta collects the minimum data required to operate the platform.
            Your profile information, connections, and activity are used solely
            to provide the service.
          </p>
          <p>
            Investor profiles are hidden by default. Discoverability is
            opt-in and can be changed at any time from Settings.
          </p>
          <p>
            We do not sell personal data. We do not run behavioral advertising.
            Sponsored content is clearly labeled.
          </p>
          <p>
            Full privacy policy will be published before public launch.
          </p>
        </div>
      </div>
    </div>
  );
}
