import { Link } from "react-router-dom";
import {
  Upload,
  Files,
  ChartNoAxesCombined,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react";

const quickActions = [
  {
    title: "Upload Files",
    description: "Add Excel, CSV, PDF, or Word documents.",
    path: "/upload",
    icon: Upload,
    iconStyle: "bg-blue-100 text-blue-600",
  },
  {
    title: "My Files",
    description: "Browse and manage your uploaded files.",
    path: "/files",
    icon: Files,
    iconStyle: "bg-violet-100 text-violet-600",
  },
  {
    title: "Analytics",
    description: "Explore insights from your data.",
    path: "/analytics",
    icon: ChartNoAxesCombined,
    iconStyle: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Excel Templates",
    description: "Browse and download ready-to-use Excel templates.",
    path: "/templates",
    icon: FileSpreadsheet,
    iconStyle: "bg-amber-100 text-amber-600",
  },
];

function DashboardPage() {
  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-blue-600">Workspace</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-2 text-slate-500">
          Your data workspace at a glance.
        </p>
      </div>

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-blue-900 p-8 text-white shadow-sm">
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium text-blue-200">
            Welcome to ExcelFlow AI
          </p>

          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            Turn your files into useful insights.
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Upload your documents, organize your workspace, and get ready to
            explore your data.
          </p>

          <Link
            to="/upload"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
          >
            Upload files
            <ArrowRight size={16} />
          </Link>
        </div>

        <div
          aria-hidden="true"
          className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[28px] border-white/5"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-blue-400/10"
        />
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Quick actions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose what you want to do next.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.path}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.iconStyle}`}
                  >
                    <Icon size={21} />
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;