
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ChevronRight,
  CloudUpload,
  FileSpreadsheet,
  Filter,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: CloudUpload,
    title: "Spreadsheet Management",
    description:
      "Upload and organize your Excel and CSV files in one secure workspace.",
    color: "blue",
  },
  {
    icon: Table2,
    title: "Advanced Data Explorer",
    description:
      "Search, sort, filter and inspect your spreadsheet data with ease.",
    color: "violet",
  },
  {
    icon: BarChart3,
    title: "Data Insights",
    description:
      "Understand your datasets through structured previews and column profiling.",
    color: "emerald",
  },
  {
    icon: Bot,
    title: "AI-Powered Assistance",
    description:
      "Get assistance with spreadsheet workflows, formulas and data analysis.",
    color: "amber",
  },
  {
    icon: Filter,
    title: "Data Organization",
    description:
      "Explore columns, find relevant records and work with your data more efficiently.",
    color: "pink",
  },
  {
    icon: ShieldCheck,
    title: "Your Workspace",
    description:
      "Keep your uploaded datasets organized within your personal account.",
    color: "cyan",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload your data",
    description: "Start by uploading an Excel or CSV file.",
  },
  {
    number: "02",
    title: "Explore your dataset",
    description: "Search, filter, sort and inspect your spreadsheet.",
  },
  {
    number: "03",
    title: "Discover insights",
    description: "Understand your data and generate useful reports.",
  },
];

function FeatureCard({ feature }) {
  const Icon = feature.icon;

  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    pink: "bg-pink-50 text-pink-600",
    cyan: "bg-cyan-50 text-cyan-600",
  };

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClasses[feature.color]}`}>
        <Icon size={23} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-900">
        {feature.title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        {feature.description}
      </p>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-600 transition group-hover:gap-3">
        Explore
        <ArrowRight size={16} />
      </div>
    </article>
  );
}

function DashboardPreview() {
  const bars = [35, 55, 42, 75, 52, 88, 64, 95, 70, 82, 58, 90];

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-5 rounded-[2rem] bg-blue-500/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-blue-950/10">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <FileSpreadsheet size={19} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                ExcelFlow AI
              </p>
              <p className="text-xs text-slate-400">
                Data workspace
              </p>
            </div>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Workspace
          </span>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="text-xs font-medium text-slate-400">
              YOUR DATA OVERVIEW
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              Welcome to your workspace
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Datasets", value: "12", color: "text-blue-600" },
              { label: "Rows", value: "2.4K", color: "text-violet-600" },
              { label: "Columns", value: "48", color: "text-emerald-600" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className={`mt-2 text-xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Data activity
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Illustrative dashboard preview
                </p>
              </div>

              <BarChart3 size={19} className="text-blue-600" />
            </div>

            <div className="mt-6 flex h-36 items-end gap-2">
              {bars.map((height, index) => (
                <div
                  key={index}
                  className="flex flex-1 items-end"
                >
                  <div
                    style={{ height: `${height}%` }}
                    className="w-full rounded-t-md bg-gradient-to-t from-blue-700 to-blue-400 opacity-90"
                  />
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-between text-[10px] text-slate-400">
              <span>Jan</span>
              <span>Mar</span>
              <span>May</span>
              <span>Jul</span>
              <span>Sep</span>
              <span>Dec</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800">
                Recent dataset
              </p>
              <span className="text-xs text-blue-600">Preview</span>
            </div>

            {["Sales_Data.xlsx", "Monthly_Report.csv"].map((name) => (
              <div
                key={name}
                className="flex items-center gap-3 border-t border-slate-100 py-3 first:border-0"
              >
                <FileSpreadsheet size={18} className="text-emerald-600" />
                <span className="flex-1 text-xs font-medium text-slate-700">
                  {name}
                </span>
                <CheckCircle2 size={16} className="text-emerald-500" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -right-4 top-24 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex">
        <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
          <Sparkles size={18} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-800">Smart workspace</p>
          <p className="text-[10px] text-slate-400">Work with your data</p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <FileSpreadsheet size={22} />
            </div>

            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                ExcelFlow
              </span>
              <span className="ml-1 text-lg font-extrabold text-blue-600">
                AI
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-slate-500 transition hover:text-blue-600">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-500 transition hover:text-blue-600">
              How it works
            </a>
            <a href="#about" className="text-sm font-medium text-slate-500 transition hover:text-blue-600">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden text-sm font-semibold text-slate-600 transition hover:text-blue-600 sm:block"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Get Started
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-200/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 shadow-sm">
              <Sparkles size={15} className="text-blue-600" />
              <span className="text-xs font-semibold tracking-wide text-blue-700">
                AI-POWERED SPREADSHEET WORKSPACE
              </span>
            </div>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your spreadsheets.
              <span className="block bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                Smarter decisions.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
              Bring your spreadsheet workflow together.
              Upload files, explore datasets, understand your data
              and get AI-powered assistance in one workspace.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Start for Free
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50"
              >
                Explore Features
                <ChevronRight size={17} />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                Excel & CSV support
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                Data exploration
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                Personal workspace
              </span>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 bg-white px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Powerful features
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to work with data
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-500">
              A unified workspace designed to make spreadsheet
              management and data exploration easier.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-slate-100 bg-slate-50 px-5 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Simple workflow
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From spreadsheet to insight
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-500">
              Get started with a straightforward workflow.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                  <span className="text-4xl font-black text-blue-100">
                    {step.number}
                  </span>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>

                {index !== 2 && (
                  <ArrowRight
                    size={22}
                    className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 text-blue-300 md:block"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="scroll-mt-24 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-7 py-16 text-center sm:px-14">

            <div className="pointer-events-none absolute -left-20 -top-32 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                <Zap size={27} />
              </div>

              <h2 className="mt-7 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ready to work smarter with your data?
              </h2>

              <p className="mt-5 text-base leading-7 text-slate-400">
                Bring your spreadsheets into one workspace
                and discover a better way to explore your data.
              </p>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
              >
                Create Your Account
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <FileSpreadsheet size={17} />
            </div>
            <span className="font-bold text-slate-900">
              ExcelFlow <span className="text-blue-600">AI</span>
            </span>
          </Link>

          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} ExcelFlow AI. All rights reserved.
          </p>

          <div className="flex items-center gap-5 text-xs font-medium text-slate-500">
            <Link to="/login" className="hover:text-blue-600">
              Log in
            </Link>
            <Link to="/register" className="hover:text-blue-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
