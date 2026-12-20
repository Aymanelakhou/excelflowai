
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChartNoAxesCombined,
  FileSpreadsheet,
  Upload,
  Rows3,
  Columns3,
  CircleAlert,
  RefreshCw,
  CheckCircle2,
  Database,
  Copy,
  Table2,
  Activity,
  BarChart3,
  ScanSearch,
  Network,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { apiRequest } from "../../services/api";

const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString();

const formatDecimal = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });

function AnalyticsPage() {
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [selectedFile, setSelectedFile] = useState("all");
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [selectedColumn, setSelectedColumn] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const fileResponse = await apiRequest("/files");

      if (!fileResponse.success || !Array.isArray(fileResponse.files)) {
        throw new Error("Unable to retrieve your files.");
      }

      const userFiles = fileResponse.files;
      setFiles(userFiles);

      if (userFiles.length === 0) {
        setResults([]);
        setSelectedFile("all");
        return;
      }

      const analysisResponse = await apiRequest("/data-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileIds: userFiles.slice(0, 10).map((file) => file.id),
        }),
      });

      if (!analysisResponse.success) {
        throw new Error("File analysis failed.");
      }

      setResults(analysisResponse.results || []);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const allDatasets = useMemo(() => {
    return results.flatMap((file) =>
      (file.datasets || []).map((dataset, index) => ({
        ...dataset,
        fileId: file.fileId,
        fileName: file.fileName || "Unknown file",
        datasetId: `${file.fileId}-${index}`,
      }))
    );
  }, [results]);

  const visibleDatasets = useMemo(() => {
    if (selectedFile === "all") return allDatasets;

    return allDatasets.filter(
      (dataset) => String(dataset.fileId) === selectedFile
    );
  }, [allDatasets, selectedFile]);

  const selectedDataset =
    visibleDatasets.find(
      (dataset) => dataset.datasetId === selectedDatasetId
    ) || visibleDatasets[0] || null;

  const numericColumnNames = Object.keys(
    selectedDataset?.statistics || {}
  );

  const activeColumn = numericColumnNames.includes(selectedColumn)
    ? selectedColumn
    : numericColumnNames[0] || "";

  const activeAdvanced = selectedDataset?.advancedAnalytics || {};

  const activeDistribution =
    activeAdvanced.distributions?.[activeColumn] || [];

  const activeColumnStats =
    selectedDataset?.statistics?.[activeColumn] || null;

  const allOutliers = visibleDatasets.flatMap((dataset) =>
    (dataset.advancedAnalytics?.outliers || []).map((item) => ({
      ...item,
      fileName: dataset.fileName,
      worksheet: dataset.name,
      datasetId: dataset.datasetId,
    }))
  );

  const allCorrelations = visibleDatasets.flatMap((dataset) =>
    (dataset.advancedAnalytics?.correlations || []).map((item) => ({
      ...item,
      fileName: dataset.fileName,
      worksheet: dataset.name,
      datasetId: dataset.datasetId,
    }))
  );

  const analytics = useMemo(() => {
    const totalRows = visibleDatasets.reduce(
      (sum, dataset) => sum + (dataset.rowCount || 0),
      0
    );

    const totalColumns = visibleDatasets.reduce(
      (sum, dataset) => sum + (dataset.columnCount || 0),
      0
    );

    const missingValues = visibleDatasets.reduce(
      (sum, dataset) =>
        sum + (dataset.dataQuality?.totalMissingValues || 0),
      0
    );

    const duplicateRows = visibleDatasets.reduce(
      (sum, dataset) =>
        sum + (dataset.dataQuality?.duplicateRows || 0),
      0
    );

    const totalCells = visibleDatasets.reduce(
      (sum, dataset) =>
        sum + (dataset.rowCount || 0) * (dataset.columnCount || 0),
      0
    );

    const missingPercentage = totalCells
      ? (missingValues / totalCells) * 100
      : 0;

    const completeness = Math.max(0, 100 - missingPercentage);

    const worksheetData = visibleDatasets.map((dataset) => ({
      id: dataset.datasetId,
      label: `${dataset.fileName} · ${dataset.name || "Unnamed sheet"}`,
      fileName: dataset.fileName,
      worksheet: dataset.name || "Unnamed sheet",
      rows: dataset.rowCount || 0,
      columns: dataset.columnCount || 0,
      missing: dataset.dataQuality?.totalMissingValues || 0,
      duplicates: dataset.dataQuality?.duplicateRows || 0,
    }));

    const columnTypes = {};

    visibleDatasets.forEach((dataset) => {
      (dataset.profile?.columns || []).forEach((column) => {
        const type = column.type || "unknown";
        columnTypes[type] = (columnTypes[type] || 0) + 1;
      });
    });

    const typeData = Object.entries(columnTypes).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));

    const numericStats = [];

    visibleDatasets.forEach((dataset) => {
      Object.entries(dataset.statistics || {}).forEach(
        ([column, stats]) => {
          if (!stats) return;

          numericStats.push({
            id: `${dataset.datasetId}-${column}`,
            fileName: dataset.fileName,
            worksheet: dataset.name,
            column,
            count: stats.count,
            sum: stats.sum,
            average: stats.average,
            min: stats.min,
            max: stats.max,
            median: stats.median,
          });
        }
      );
    });

    return {
      totalRows,
      totalColumns,
      missingValues,
      duplicateRows,
      missingPercentage,
      completeness,
      worksheetData,
      typeData,
      numericStats,
    };
  }, [visibleDatasets]);

  const kpis = [
    {
      title: "Files analyzed",
      value: selectedFile === "all" ? results.length : 1,
      description: `${files.length} files in your workspace`,
      icon: FileSpreadsheet,
    },
    {
      title: "Worksheets",
      value: visibleDatasets.length,
      description: "Worksheets included in this view",
      icon: Database,
    },
    {
      title: "Total rows",
      value: formatNumber(analytics.totalRows),
      description: "Across selected worksheets",
      icon: Rows3,
    },
    {
      title: "Total columns",
      value: formatNumber(analytics.totalColumns),
      description: "Detected columns",
      icon: Columns3,
    },
  ];

  const selectedFileName =
    selectedFile === "all"
      ? "All analyzed files"
      : results.find(
          (file) => String(file.fileId) === selectedFile
        )?.fileName || "Selected file";

  return (
    <div className="w-full min-w-0 space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Insights & Reporting
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Understand your spreadsheet data through interactive analytics.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Upload size={17} />
            Upload files
          </Link>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-700">
          <RefreshCw size={18} className="mr-2 inline animate-spin" />
          Analyzing your spreadsheets...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
          <button
            onClick={loadAnalytics}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && results.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <FileSpreadsheet
            className="mx-auto mb-3 text-slate-400"
            size={40}
          />

          <h2 className="font-semibold text-slate-900">
            No analyzed files yet
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Upload a spreadsheet to see your analytics.
          </p>

          <Link
            to="/upload"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Upload a file
          </Link>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <>
          {/* Status and file filter */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={19} />
              Live analysis completed
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label
                htmlFor="analytics-file-filter"
                className="text-sm font-medium text-slate-600"
              >
                Analyze:
              </label>

              <select
                id="analytics-file-filter"
                value={selectedFile}
                onChange={(event) => {
                  setSelectedFile(event.target.value);
                  setSelectedDatasetId("");
                  setSelectedColumn("");
                }}
                className="min-w-56 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
              >
                <option value="all">All analyzed files</option>

                {results.map((file) => (
                  <option
                    key={file.fileId}
                    value={String(file.fileId)}
                  >
                    {file.fileName}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {files.length > 10 && (
            <p className="text-xs text-amber-700">
              The current analysis includes the latest 10 files. Your workspace contains {files.length} files.
            </p>
          )}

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

                  <p className="mt-3 text-xs text-slate-500">
                    {kpi.description}
                  </p>
                </article>
              );
            })}
          </section>

          {/* Data quality */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-500">
                <CircleAlert size={18} />
                <span className="text-sm">Missing values</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {formatNumber(analytics.missingValues)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {analytics.missingPercentage.toFixed(2)}% of detected cells
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-500">
                <Copy size={18} />
                <span className="text-sm">Duplicate rows</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {formatNumber(analytics.duplicateRows)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Duplicate records detected
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-500">
                <Activity size={18} />
                <span className="text-sm">Data completeness</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {analytics.completeness.toFixed(2)}%
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${Math.min(100, analytics.completeness)}%`,
                  }}
                />
              </div>
            </article>
          </section>

          {/* Main charts */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">
                  Rows by worksheet
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedFileName}
                </p>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.worksheetData}
                    margin={{
                      top: 10,
                      right: 15,
                      left: 0,
                      bottom: 65,
                    }}
                  >
                    <CartesianGrid
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="label"
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={100}
                      tick={{ fill: "#64748b", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value) => [formatNumber(value), "Rows"]}
                    />
                    <Bar
                      dataKey="rows"
                      name="Rows"
                      fill="#3b82f6"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">
                Column types
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Detected data types
              </p>

              {analytics.typeData.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.typeData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        outerRadius={85}
                        label
                      >
                        {analytics.typeData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                  No column type data available
                </div>
              )}
            </article>
          </section>

          {/* Advanced Analytics: Column Explorer */}
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <ScanSearch className="text-blue-600" size={22} />
              <div>
                <h2 className="font-semibold text-slate-900">
                  Column Explorer
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Explore numeric columns and their value distributions.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Worksheet
                </label>
                <select
                  value={selectedDataset?.datasetId || ""}
                  onChange={(event) => {
                    setSelectedDatasetId(event.target.value);
                    setSelectedColumn("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                >
                  {visibleDatasets.map((dataset) => (
                    <option
                      key={dataset.datasetId}
                      value={dataset.datasetId}
                    >
                      {dataset.fileName} · {dataset.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Numeric column
                </label>
                <select
                  value={activeColumn}
                  onChange={(event) => setSelectedColumn(event.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  disabled={!numericColumnNames.length}
                >
                  {numericColumnNames.map((column) => (
                    <option key={column} value={column}>
                      {column}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeColumnStats ? (
              <>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                  {[
                    ["Count", activeColumnStats.count],
                    ["Average", activeColumnStats.average],
                    ["Median", activeColumnStats.median],
                    ["Minimum", activeColumnStats.min],
                    ["Maximum", activeColumnStats.max],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-slate-50 p-4"
                    >
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-2 break-all text-lg font-bold text-slate-900">
                        {formatDecimal(value)}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="mb-1 font-semibold text-slate-800">
                    Value distribution
                  </h3>
                  <p className="mb-4 text-xs text-slate-500">
                    Number of values in each numeric range.
                  </p>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activeDistribution}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="range"
                          angle={-25}
                          textAnchor="end"
                          height={75}
                          tick={{ fontSize: 10 }}
                        />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Values"
                          fill="#6366f1"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            ) : (
              <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
                No numeric columns available in this worksheet.
              </p>
            )}
          </section>

          {/* Advanced Analytics: Outliers */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-900">
                Outlier Detection
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Unusual numeric values detected using the IQR method.
              </p>
            </div>

            {allOutliers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-3 py-3">File</th>
                      <th className="px-3 py-3">Worksheet</th>
                      <th className="px-3 py-3">Column</th>
                      <th className="px-3 py-3">Outliers</th>
                      <th className="px-3 py-3">Lower bound</th>
                      <th className="px-3 py-3">Upper bound</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allOutliers.map((item, index) => (
                      <tr
                        key={`${item.datasetId}-${item.column}-${index}`}
                        className="border-b border-slate-100"
                      >
                        <td className="px-3 py-3">{item.fileName}</td>
                        <td className="px-3 py-3">{item.worksheet}</td>
                        <td className="px-3 py-3 font-medium">
                          {item.column}
                        </td>
                        <td className="px-3 py-3 font-semibold text-amber-600">
                          {formatNumber(item.outlierCount)}
                        </td>
                        <td className="px-3 py-3">
                          {formatDecimal(item.lowerBound)}
                        </td>
                        <td className="px-3 py-3">
                          {formatDecimal(item.upperBound)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg bg-emerald-50 p-5 text-sm text-emerald-700">
                No outliers detected in the selected datasets.
              </p>
            )}

            {allOutliers.some(
              (item) => item.sampleOutliers?.length > 0
            ) && (
              <div className="mt-5">
                <h3 className="mb-3 font-semibold text-slate-800">
                  Detected values
                </h3>

                <div className="space-y-2">
                  {allOutliers.flatMap((item) =>
                    (item.sampleOutliers || []).map((outlier, index) => (
                      <div
                        key={`${item.datasetId}-${item.column}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 p-3 text-sm"
                      >
                        <span className="font-medium text-slate-700">
                          {item.column} · {item.worksheet}
                        </span>
                        <span className="text-amber-800">
                          Value: {outlier.value} · Row: {outlier.rowNumber}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Advanced Analytics: Correlation */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Network className="text-blue-600" size={22} />
              <div>
                <h2 className="font-semibold text-slate-900">
                  Correlation Analysis
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pearson correlation between numeric columns in each worksheet.
                </p>
              </div>
            </div>

            {allCorrelations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-3 py-3">Worksheet</th>
                      <th className="px-3 py-3">Column A</th>
                      <th className="px-3 py-3">Column B</th>
                      <th className="px-3 py-3">Correlation</th>
                      <th className="px-3 py-3">Samples</th>
                      <th className="px-3 py-3">Relationship</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allCorrelations.map((item, index) => {
                      const value = item.correlation;
                      const strength = Math.abs(value);

                      const relationship =
                        strength >= 0.7
                          ? "Strong"
                          : strength >= 0.4
                            ? "Moderate"
                            : "Weak";

                      return (
                        <tr
                          key={`${item.datasetId}-${index}`}
                          className="border-b border-slate-100"
                        >
                          <td className="px-3 py-3">{item.worksheet}</td>
                          <td className="px-3 py-3 font-medium">
                            {item.columnA}
                          </td>
                          <td className="px-3 py-3 font-medium">
                            {item.columnB}
                          </td>
                          <td className="px-3 py-3 font-semibold">
                            {value.toFixed(3)}
                          </td>
                          <td className="px-3 py-3">
                            {formatNumber(item.sampleCount)}
                          </td>
                          <td className="px-3 py-3">
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                              {relationship}{" "}
                              {value >= 0 ? "Positive" : "Negative"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg bg-slate-50 p-5 text-sm text-slate-500">
                No valid numeric column pairs available for correlation analysis.
                At least three paired observations and non-constant columns are required.
              </p>
            )}
          </section>

          {/* Worksheet details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Table2 className="text-blue-600" size={21} />
              <div>
                <h2 className="font-semibold text-slate-900">
                  Worksheet details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Detailed analysis of each worksheet.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="px-3 py-3">File</th>
                    <th className="px-3 py-3">Worksheet</th>
                    <th className="px-3 py-3">Rows</th>
                    <th className="px-3 py-3">Columns</th>
                    <th className="px-3 py-3">Missing</th>
                    <th className="px-3 py-3">Duplicates</th>
                  </tr>
                </thead>

                <tbody>
                  {analytics.worksheetData.map((sheet) => (
                    <tr
                      key={sheet.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-3 font-medium text-slate-800">
                        {sheet.fileName}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {sheet.worksheet}
                      </td>
                      <td className="px-3 py-3">
                        {formatNumber(sheet.rows)}
                      </td>
                      <td className="px-3 py-3">
                        {formatNumber(sheet.columns)}
                      </td>
                      <td className="px-3 py-3">
                        {formatNumber(sheet.missing)}
                      </td>
                      <td className="px-3 py-3">
                        {formatNumber(sheet.duplicates)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Numeric statistics */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <BarChart3 className="text-blue-600" size={21} />
              <div>
                <h2 className="font-semibold text-slate-900">
                  Numeric statistics
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Statistical summaries for detected numeric columns.
                </p>
              </div>
            </div>

            {analytics.numericStats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-3 py-3">Column</th>
                      <th className="px-3 py-3">Worksheet</th>
                      <th className="px-3 py-3">Count</th>
                      <th className="px-3 py-3">Sum</th>
                      <th className="px-3 py-3">Average</th>
                      <th className="px-3 py-3">Min</th>
                      <th className="px-3 py-3">Max</th>
                      <th className="px-3 py-3">Median</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.numericStats.map((stat) => (
                      <tr
                        key={stat.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-3 py-3 font-medium text-slate-800">
                          {stat.column}
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {stat.worksheet}
                        </td>
                        <td className="px-3 py-3">
                          {formatNumber(stat.count)}
                        </td>
                        <td className="px-3 py-3">
                          {formatDecimal(stat.sum)}
                        </td>
                        <td className="px-3 py-3">
                          {formatDecimal(stat.average)}
                        </td>
                        <td className="px-3 py-3">{stat.min}</td>
                        <td className="px-3 py-3">{stat.max}</td>
                        <td className="px-3 py-3">{stat.median}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                No numeric columns were detected in this selection.
              </p>
            )}
          </section>

          {/* Quick insights */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ChartNoAxesCombined size={20} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">
                  Quick insights
                </h2>
                <p className="text-sm text-slate-500">
                  Calculated from the selected datasets.
                </p>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-slate-600">
              <li className="rounded-lg bg-slate-50 p-3">
                {visibleDatasets.length} worksheet(s) contain{" "}
                {formatNumber(analytics.totalRows)} rows and{" "}
                {formatNumber(analytics.totalColumns)} columns.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                The analysis detected{" "}
                {formatNumber(analytics.missingValues)} missing values.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                The analysis detected{" "}
                {formatNumber(analytics.duplicateRows)} duplicate rows.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                Data completeness is{" "}
                {analytics.completeness.toFixed(2)}%.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                {allOutliers.reduce(
                  (sum, item) => sum + item.outlierCount,
                  0
                )}{" "}
                potential outlier(s) were detected.
              </li>
            </ul>
          </section>

          {/* Analyzed files */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              Analyzed files
            </h2>

            <div className="space-y-3">
              {results
                .filter(
                  (file) =>
                    selectedFile === "all" ||
                    String(file.fileId) === selectedFile
                )
                .map((file) => (
                  <div
                    key={file.fileId}
                    className="flex flex-col gap-2 rounded-lg bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet
                        className="text-blue-600"
                        size={22}
                      />
                      <div>
                        <p className="font-medium text-slate-800">
                          {file.fileName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {file.sheetCount} worksheet(s) · {file.fileType}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-medium text-emerald-700">
                      Analysis complete
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default AnalyticsPage;
