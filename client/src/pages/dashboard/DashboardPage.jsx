
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Upload,
  Files,
  ChartNoAxesCombined,
  FileSpreadsheet,
  ArrowRight,
  Database,
  Clock3,
  RefreshCw,
  HardDrive,
  FileText,
  AlertCircle,
} from "lucide-react";
import { getMyFiles } from "../../services/api";

const quickActions = [
  {
    title: "Upload Files",
    description: "Upload Excel and CSV files to your workspace.",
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
    title: "Data Explorer",
    description: "Explore, filter and analyze your data.",
    path: "/data-explorer",
    icon: ChartNoAxesCombined,
    iconStyle: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Excel Templates",
    description: "Discover ready-to-use Excel templates.",
    path: "/templates",
    icon: FileSpreadsheet,
    iconStyle: "bg-amber-100 text-amber-600",
  },
];

function formatFileSize(bytes = 0) {
  if (!bytes || bytes <= 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

function formatDate(date) {
  if (!date) return "Unknown date";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Unknown date";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getExtension(filename = "") {
  return filename.split(".").pop()?.toLowerCase() || "file";
}

function isSpreadsheet(file) {
  const extension = getExtension(file.originalName);

  return ["xlsx", "xls", "csv"].includes(extension);
}

function DashboardPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");
      const response = await getMyFiles();

      if (!response.success || !Array.isArray(response.files)) {
        throw new Error("Unable to load your workspace data.");
      }

      setFiles(response.files);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const totalStorage = files.reduce(
      (total, file) => total + Number(file.size || 0),
      0
    );

    const spreadsheetCount = files.filter(isSpreadsheet).length;

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    const recentUploads = files.filter((file) => {
      const date = new Date(file.createdAt).getTime();
      return !Number.isNaN(date) && date >= sevenDaysAgo;
    }).length;

    return {
      totalFiles: files.length,
      totalStorage,
      spreadsheetCount,
      recentUploads,
    };
  }, [files]);

  const fileTypes = useMemo(() => {
    const counts = {};

    files.forEach((file) => {
      const extension = getExtension(file.originalName);
      counts[extension] = (counts[extension] || 0) + 1;
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [files]);

  const maxFileTypeCount = Math.max(
    1,
    ...fileTypes.map(([, count]) => count)
  );

  const recentFiles = files.slice(0, 5);

  const statCards = [
    {
      label: "Total Files",
      value: stats.totalFiles,
      description: "Files in your workspace",
      icon: Files,
      style: "bg-blue-50 text-blue-600",
    },
    {
      label: "Storage Used",
      value: formatFileSize(stats.totalStorage),
      description: "Total uploaded file size",
      icon: Database,
      style: "bg-violet-50 text-violet-600",
    },
    {
      label: "Excel Files",
      value: stats.spreadsheetCount,
      description: "Excel and CSV documents",
      icon: FileSpreadsheet,
      style: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Recent Uploads",
      value: stats.recentUploads,
      description: "Uploaded in the last 7 days",
      icon: Clock3,
      style: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-600">Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Monitor your files and explore your data.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            onClick={loadDashboard}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-blue-900 p-7 text-white shadow-sm sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium text-blue-200">
            Welcome to ExcelFlow AI
          </p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            Your data. One powerful workspace.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Upload your spreadsheets, organize your files, and turn raw data
            into meaningful insights.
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

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Workspace Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your workspace statistics at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </span>
                  <span className={`rounded-lg p-2 ${stat.style}`}>
                    <Icon size={20} />
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-2xl font-bold text-slate-900">
                    {loading ? "..." : stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent files and file types */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent files */}
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-900">
                Recent Files
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest uploaded documents.
              </p>
            </div>

            <Link
              to="/files"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Loading files...
              </div>
            ) : recentFiles.length === 0 ? (
              <div className="p-8 text-center">
                <Files size={32} className="mx-auto text-slate-300" />
                <p className="mt-3 font-medium text-slate-700">
                  No files yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Upload your first file to get started.
                </p>
                <Link
                  to="/upload"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                >
                  Upload a file <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              recentFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 p-4 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                      {isSpreadsheet(file) ? (
                        <FileSpreadsheet size={20} />
                      ) : (
                        <FileText size={20} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {file.originalName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatFileSize(Number(file.size || 0))} ·{" "}
                        {formatDate(file.createdAt)}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium uppercase text-slate-600">
                    {getExtension(file.originalName)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* File types */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <HardDrive size={19} className="text-blue-600" />
            <h2 className="font-semibold text-slate-900">
              File Types
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Distribution by file extension.
          </p>

          {loading ? (
            <p className="mt-8 text-center text-sm text-slate-500">
              Loading...
            </p>
          ) : fileTypes.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500">
              Upload files to see your statistics.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {fileTypes.map(([extension, count]) => (
                <div key={extension}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium uppercase text-slate-700">
                      .{extension}
                    </span>
                    <span className="text-slate-500">{count} files</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{
                        width: `${(count / maxFileTypeCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Total storage used
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {loading ? "..." : formatFileSize(stats.totalStorage)}
            </p>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose what you want to do next.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
