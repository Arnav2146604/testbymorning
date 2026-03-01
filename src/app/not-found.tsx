import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black bg-gradient-to-r from-blue-500 to-emerald-400 bg-clip-text text-transparent mb-4">
          404
        </div>
        <h1 className="text-2xl font-bold text-slate-200 mb-3">
          Page not found
        </h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/"
            className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-300 hover:bg-white/10 transition"
          >
            Home
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg text-sm text-white font-medium hover:opacity-90 transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
