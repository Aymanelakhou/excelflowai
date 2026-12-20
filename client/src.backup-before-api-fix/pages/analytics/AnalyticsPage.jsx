import { Link } from "react-router-dom";
import {
  ChartNoAxesCombined,
  FileSpreadsheet,
  Upload,
  ArrowRight,
  TrendingUp,
  Rows3,
  Columns3,
  CircleAlert,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

const monthlyData = [
  { month: "Jan", value: 120 },
  { month: "Feb", value: 180 },
  { month: "Mar", value: 150 },
  { month: "Apr", value: 240 },
  { month: "May", value: 210 },
  { month: "Jun", value: 300 },
];

const categoryData = [
  { category: "Sales", value: 420 },
  { category: "Marketing", value: 310 },
  { category: "Operations", value: 240 },
  { category: "Support", value: 180 },
];

const kpis = [
  {
    title: "Files analyzed",
    value: "12",
    description: "Across your workspace",
    icon: FileSpreadsheet,
  },
  {
    title: "Total rows",
    value: "8,420",
    description: "Rows processed",
    icon: Rows3,
  },
  {
    title: "Columns detected",
    value: "64",
    description: "Across all files",
    icon: Columns3,
  },
  {
    title: "Missing values",
    value: "2.4%",
    description: "Of analyzed cells",
    icon: CircleAlert,
  },
];

function AnalyticsPage() {
  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">Insights</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Analytics
          </h1>
          <p className="mt-2 text-slate-500">
            Explore summaries, trends, and insights from your spreadsheet data.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Upload size={17} />
          Upload files
        </Link>
      </div>

      {/* Demo notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        Demo dashboard — these figures are sample data and are not yet connected
        to your uploaded Excel files.
      </div>

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;

          return (
            <article
              key={kpi.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {kpi.title}
                  </p>
                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    {kpi.value}
                  </p>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={21} />
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-500">{kpi.description}</p>
            </article>
          );
        })}
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Monthly trend</h2>
              <p className="mt-1 text-sm text-slate-500">
                Sample values across the last six months
              </p>
            </div>

            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <TrendingUp size={14} />
              Sample trend
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="analyticsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#analyticsArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-6">
            <h2 className="font-semibold text-slate-900">Values by category</h2>
            <p className="mt-1 text-sm text-slate-500">
              Example comparison
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={85}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#3b82f6"
                  radius={[0, 5, 5, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Insights summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ChartNoAxesCombined size={20} />
          </span>

          <div>
            <h2 className="font-semibold text-slate-900">Quick insights</h2>
            <p className="text-sm text-slate-500">
              Example observations from the demo dataset
            </p>
          </div>
        </div>

        <ul className="space-y-3 text-sm text-slate-600">
          <li className="rounded-lg bg-slate-50 p-3">
            The sample monthly value reaches its highest point in June.
          </li>
          <li className="rounded-lg bg-slate-50 p-3">
            Sales is the largest category in the example comparison.
          </li>
          <li className="rounded-lg bg-slate-50 p-3">
            Missing values are shown as a sample KPI; actual data quality checks
            are not connected yet.
          </li>
        </ul>
      </section>

      {/* Upload call to action */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <FileSpreadsheet size={24} />
          </span>

          <div>
            <h2 className="font-semibold text-slate-900">
              Analyze your own spreadsheet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload an Excel file to prepare the next step: connecting real
              spreadsheet data to these analytics components.
            </p>
          </div>
        </div>

        <Link
          to="/upload"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Go to Upload Files
          <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

export default AnalyticsPage;