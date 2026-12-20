import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="text-xl font-bold">
          ExcelFlow AI
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-medium text-slate-300 hover:text-white"
          >
            Log In
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500"
          >
            Get Started
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            AI-powered spreadsheet workspace
          </p>

          <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
            Turn your spreadsheets into smarter decisions.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            Manage Excel files, explore your data, and get AI-powered help with
            analysis and spreadsheet workflows—all in one workspace.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
            >
              Get Started
            </Link>

            <a
              href="#features"
              className="rounded-lg border border-slate-700 px-6 py-3 font-semibold hover:bg-slate-800"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-semibold">Your data workspace</span>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
              AI ready
            </span>
          </div>

          <div className="space-y-3">
            {["Excel File Management", "Data Analysis", "AI Assistant"].map(
              (feature) => (
                <div
                  key={feature}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-4"
                >
                  <span className="text-slate-200">{feature}</span>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 pb-20">
        <h2 className="text-2xl font-bold">Everything you need to work with data</h2>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <FeatureCard
            title="File Management"
            description="Upload and organize your spreadsheet files."
          />
          <FeatureCard
            title="Data Exploration"
            description="Inspect and understand your data more easily."
          />
          <FeatureCard
            title="AI Assistant"
            description="Ask questions and get help with formulas and analysis."
          />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ title, description }) {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
    </article>
  );
}