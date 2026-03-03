export default function MessagesPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
      <p className="text-sm text-slate-500 mt-1">Direct conversations</p>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <svg
          className="w-8 h-8 text-slate-300 mx-auto mb-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
        <p className="text-sm font-medium text-slate-500">Coming soon</p>
        <p className="text-xs text-slate-400 mt-1">
          Direct messaging between matched connections.
        </p>
      </div>
    </div>
  );
}
