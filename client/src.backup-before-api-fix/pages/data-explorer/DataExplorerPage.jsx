import { Link } from "react-router-dom";
import {
  Upload,
  Search,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react";

function DataExplorerPage() {
  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-blue-600">Explore</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Data Explorer
        </h1>
        <p className="mt-2 text-slate-500">
          Explore, search, and understand your dataset.
        </p>
      </div>

      {/* Dataset toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            placeholder="Search dataset..."
            aria-label="Search dataset"
            disabled
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to="/templates"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <FileSpreadsheet size={17} />
            Browse Templates
          </Link>

          <Link
            to="/upload"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Upload size={17} />
            Upload data
          </Link>
        </div>
      </div>

      {/* Explorer area */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">Dataset preview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Your table and column details will appear here.
          </p>
        </div>

        <div className="flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FileSpreadsheet size={30} />
          </span>

          <h3 className="mt-5 text-lg font-semibold text-slate-900">
            No dataset selected
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Upload an Excel or CSV file to preview its rows and columns and
            start exploring your data.
          </p>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link
              to="/upload"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Choose a dataset
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/templates"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Find an Excel template
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DataExplorerPage;