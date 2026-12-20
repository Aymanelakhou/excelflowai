
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Upload,
  Search,
  FileSpreadsheet,
  Database,
  Rows3,
  Columns3,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  RefreshCw,
  X,
  FileText,
} from "lucide-react";

import {
  getMyFiles,
  getFilePreview,
} from "../../services/api";

const PAGE_SIZES = [10, 25, 50];

function getColumnKey(column) {
  if (typeof column === "string") return column;

  return (
    column?.key ??
    column?.name ??
    column?.header ??
    column?.label ??
    ""
  );
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    if (value.text) return String(value.text);
    if (value.result !== undefined) return String(value.result);

    try {
      return JSON.stringify(value);
    } catch {
      return "[Object]";
    }
  }

  return String(value);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function getValueType(values) {
  const populated = values.filter(
    (value) => value !== null && value !== undefined && value !== ""
  );

  if (!populated.length) return "Empty";

  const sample = populated[0];

  if (typeof sample === "number") return "Number";
  if (typeof sample === "boolean") return "Boolean";

  if (
    typeof sample === "string" &&
    !Number.isNaN(Date.parse(sample)) &&
    Number.isNaN(Number(sample)) &&
    /[-/T:]/.test(sample)
  ) {
    return "Date";
  }

  if (
    typeof sample === "string" &&
    sample.trim() !== "" &&
    !Number.isNaN(Number(sample))
  ) {
    return "Number";
  }

  return "Text";
}

function DataExplorerPage() {
  const [files, setFiles] = useState([]);
  const [selectedFileId, setSelectedFileId] = useState("");
  const [preview, setPreview] = useState(null);

  const [loadingFiles, setLoadingFiles] = useState(true);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState("");

  const [activeSheet, setActiveSheet] = useState(0);
  const [search, setSearch] = useState("");
  const [filterColumn, setFilterColumn] = useState("");
  const [filterValue, setFilterValue] = useState("");

  const [sortConfig, setSortConfig] = useState({
    column: "",
    direction: "asc",
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showProfiling, setShowProfiling] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Load user's files
  useEffect(() => {
    let cancelled = false;

    async function loadFiles() {
      try {
        setLoadingFiles(true);
        setError("");

        const response = await getMyFiles();

        if (cancelled) return;

        const userFiles = response.files || [];
        setFiles(userFiles);

        if (userFiles.length > 0) {
          setSelectedFileId(String(userFiles[0].id));
        } else {
          setSelectedFileId("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load your files.");
        }
      } finally {
        if (!cancelled) setLoadingFiles(false);
      }
    }

    loadFiles();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load selected file preview
  useEffect(() => {
    if (!selectedFileId) {
      setPreview(null);
      return;
    }

    let cancelled = false;

    async function loadPreview() {
      try {
        setLoadingPreview(true);
        setError("");
        setPreview(null);
        setActiveSheet(0);
        setPage(1);

        const response = await getFilePreview(selectedFileId);

        if (cancelled) return;

        setPreview(response);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load file preview.");
        }
      } finally {
        if (!cancelled) setLoadingPreview(false);
      }
    }

    loadPreview();

    return () => {
      cancelled = true;
    };
  }, [selectedFileId, reloadKey]);

  const selectedFile = files.find(
    (file) => String(file.id) === String(selectedFileId)
  );

  const sheets = preview?.preview?.sheets || [];
  const currentSheet = sheets[activeSheet];

  const columns = currentSheet?.columns || [];
  const rows = currentSheet?.rows || [];

  const columnNames = columns
    .map(getColumnKey)
    .filter(Boolean);

  // Search, filter and sorting
  const processedRows = useMemo(() => {
    let result = [...rows];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((row) =>
        columnNames.some((column) =>
          displayValue(row[column]).toLowerCase().includes(query)
        )
      );
    }

    if (filterColumn && filterValue.trim()) {
      const query = filterValue.toLowerCase();

      result = result.filter((row) =>
        displayValue(row[filterColumn])
          .toLowerCase()
          .includes(query)
      );
    }

    if (sortConfig.column) {
      result.sort((a, b) => {
        const first = a[sortConfig.column];
        const second = b[sortConfig.column];

        const aValue = first ?? "";
        const bValue = second ?? "";

        let comparison;

        if (
          typeof aValue === "number" &&
          typeof bValue === "number"
        ) {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(
            String(bValue),
            undefined,
            {
              numeric: true,
              sensitivity: "base",
            }
          );
        }

        return sortConfig.direction === "asc"
          ? comparison
          : -comparison;
      });
    }

    return result;
  }, [
    rows,
    search,
    filterColumn,
    filterValue,
    sortConfig,
    columnNames,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedRows.length / pageSize)
  );

  const paginatedRows = processedRows.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // Column profiling
  const profile = useMemo(() => {
    return columnNames.map((column) => {
      const values = rows.map((row) => row[column]);

      const populated = values.filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          value !== ""
      );

      const unique = new Set(
        populated.map((value) => displayValue(value))
      );

      return {
        name: column,
        type: getValueType(values),
        filled: populated.length,
        empty: values.length - populated.length,
        unique: unique.size,
      };
    });
  }, [rows, columnNames]);

  const fileName =
    preview?.file?.originalName ||
    selectedFile?.originalName ||
    "Selected dataset";

  const totalRows = currentSheet?.rowCount ?? rows.length;
  const totalColumns = currentSheet?.columnCount ?? columns.length;
  const previewRows = currentSheet?.previewRowCount ?? rows.length;

  function handleSort(column) {
    setSortConfig((current) => ({
      column,
      direction:
        current.column === column && current.direction === "asc"
          ? "desc"
          : "asc",
    }));

    setPage(1);
  }

  function resetFilters() {
    setSearch("");
    setFilterColumn("");
    setFilterValue("");
    setSortConfig({
      column: "",
      direction: "asc",
    });
    setPage(1);
  }

  function handleSheetChange(index) {
    setActiveSheet(index);
    resetFilters();
  }

  function handleExportPDF() {
    if (!currentSheet || processedRows.length === 0) {
      setError("There is no data available to export.");
      return;
    }

    const reportWindow = window.open("", "_blank");

    if (!reportWindow) {
      setError("Please allow pop-ups to generate your PDF report.");
      return;
    }

    const tableHeaders = columnNames
      .map((column) => `<th>${escapeHtml(column)}</th>`)
      .join("");

    const tableRows = processedRows
      .map(
        (row, index) => `
          <tr>
            <td>${row.sourceRowNumber ?? index + 1}</td>
            ${columnNames
              .map(
                (column) =>
                  `<td>${escapeHtml(displayValue(row[column]))}</td>`
              )
              .join("")}
          </tr>
        `
      )
      .join("");

    const profileRows = profile
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.type)}</td>
            <td>${item.filled}</td>
            <td>${item.empty}</td>
            <td>${item.unique}</td>
          </tr>
        `
      )
      .join("");

    const reportHTML = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Data Explorer Report - ${escapeHtml(fileName)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #1e293b;
            padding: 30px;
            font-size: 12px;
          }

          h1 {
            color: #1d4ed8;
            margin-bottom: 5px;
          }

          h2 {
            margin-top: 30px;
            color: #334155;
          }

          .subtitle {
            color: #64748b;
            line-height: 1.8;
          }

          .summary {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin: 25px 0;
          }

          .stat {
            border: 1px solid #e2e8f0;
            padding: 12px;
            border-radius: 8px;
          }

          .stat strong {
            display: block;
            font-size: 20px;
            margin-top: 8px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
          }

          th, td {
            border: 1px solid #e2e8f0;
            padding: 8px;
            text-align: left;
            overflow-wrap: anywhere;
          }

          th {
            background: #eff6ff;
            color: #1e40af;
          }

          tr {
            page-break-inside: avoid;
          }

          .footer {
            margin-top: 30px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 12px;
          }

          @page {
            size: landscape;
            margin: 12mm;
          }

          @media print {
            body {
              padding: 0;
            }
          }
        </style>
      </head>

      <body>
        <h1>ExcelFlow AI</h1>
        <h2>Data Explorer Report</h2>

        <p class="subtitle">
          Dataset: ${escapeHtml(fileName)}<br>
          Worksheet: ${escapeHtml(currentSheet.name || "Sheet 1")}<br>
          Generated: ${escapeHtml(new Date().toLocaleString())}<br>
          Search: ${escapeHtml(search || "None")}<br>
          Filter column: ${escapeHtml(filterColumn || "None")}<br>
          Filter value: ${escapeHtml(filterValue || "None")}
        </p>

        <div class="summary">
          <div class="stat">
            Total worksheet rows
            <strong>${totalRows.toLocaleString()}</strong>
          </div>

          <div class="stat">
            Columns
            <strong>${totalColumns.toLocaleString()}</strong>
          </div>

          <div class="stat">
            Preview rows
            <strong>${previewRows.toLocaleString()}</strong>
          </div>

          <div class="stat">
            Filtered results
            <strong>${processedRows.length.toLocaleString()}</strong>
          </div>
        </div>

        <h2>Column Profiling</h2>

        <table>
          <thead>
            <tr>
              <th>Column</th>
              <th>Type</th>
              <th>Filled</th>
              <th>Empty</th>
              <th>Unique</th>
            </tr>
          </thead>

          <tbody>
            ${profileRows}
          </tbody>
        </table>

        <h2>Dataset Records</h2>

        <table>
          <thead>
            <tr>
              <th>#</th>
              ${tableHeaders}
            </tr>
          </thead>

          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div class="footer">
          Generated by ExcelFlow AI.<br>
          Data profiling and records are based on the available preview rows
          (up to 200 rows per worksheet), not necessarily the entire source file.
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    reportWindow.document.open();
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
  }

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Workspace / Explore
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Data Explorer
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Explore, search, filter and understand your datasets.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Upload size={17} />
          Upload dataset
        </Link>
      </div>

      {/* Dataset selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Database size={20} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Active dataset
              </h2>

              <p className="text-xs text-slate-500">
                Select a file from your workspace
              </p>
            </div>
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <select
              value={selectedFileId}
              onChange={(event) => setSelectedFileId(event.target.value)}
              disabled={loadingFiles || files.length === 0}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-80"
            >
              <option value="">
                {loadingFiles ? "Loading files..." : "Select a dataset"}
              </option>

              {files.map((file) => (
                <option key={file.id} value={String(file.id)}>
                  {file.originalName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={!selectedFileId || loadingPreview}
              title="Reload preview"
              className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Errors */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Loading */}
      {loadingFiles || loadingPreview ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <RefreshCw className="animate-spin text-blue-600" size={28} />

          <p className="mt-4 text-sm font-medium text-slate-600">
            {loadingFiles
              ? "Loading your datasets..."
              : "Preparing dataset preview..."}
          </p>
        </div>
      ) : !selectedFileId ? (
        <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FileSpreadsheet size={30} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            No dataset selected
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Upload an Excel or CSV file to preview its rows and columns
            and start exploring your data.
          </p>

          <Link
            to="/upload"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Upload size={17} />
            Upload your first dataset
          </Link>
        </section>
      ) : currentSheet ? (
        <>

          {/* Dataset overview */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Total rows</p>
                <Rows3 size={18} className="text-blue-600" />
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {totalRows.toLocaleString()}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Rows in worksheet
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Columns</p>
                <Columns3 size={18} className="text-indigo-600" />
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {totalColumns.toLocaleString()}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Detected columns
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Preview rows</p>
                <Database size={18} className="text-emerald-600" />
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {previewRows.toLocaleString()}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Available for exploration
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Filtered rows</p>
                <Filter size={18} className="text-amber-600" />
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {processedRows.length.toLocaleString()}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Matching preview records
              </p>
            </div>
          </div>

          {/* Dataset information */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <FileSpreadsheet size={20} />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-slate-900">
                    {fileName}
                  </h2>

                  <p className="text-xs text-slate-500">
                    {sheets.length} worksheet{sheets.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Preview ready
              </span>
            </div>
          </section>

          {/* Worksheet tabs */}
          {sheets.length > 1 && (
            <div className="flex gap-2 overflow-x-auto border-b border-slate-200">
              {sheets.map((sheet, index) => (
                <button
                  key={`${sheet.name}-${index}`}
                  type="button"
                  onClick={() => handleSheetChange(index)}
                  className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
                    activeSheet === index
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {sheet.name || `Sheet ${index + 1}`}
                </button>
              ))}
            </div>
          )}

          {/* Data preview */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <h2 className="font-semibold text-slate-900">
                  Dataset preview
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Search, sort and filter your data.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">

                {/* Export PDF */}
                <button
                  type="button"
                  onClick={handleExportPDF}
                  disabled={processedRows.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FileText size={14} />
                  Export PDF Report
                </button>

                {/* Reset filters */}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw size={14} />
                  Reset filters
                </button>

              </div>
            </div>

            {/* Search and filter toolbar */}
            <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 p-4 lg:grid-cols-2">

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search across all columns..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                <select
                  value={filterColumn}
                  onChange={(event) => {
                    setFilterColumn(event.target.value);
                    setPage(1);
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Filter by column</option>

                  {columnNames.map((column) => (
                    <option key={column} value={column}>
                      {column}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={filterValue}
                  onChange={(event) => {
                    setFilterValue(event.target.value);
                    setPage(1);
                  }}
                  disabled={!filterColumn}
                  placeholder="Filter value..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>
            </div>

            {/* Table */}
            {columnNames.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No columns were detected in this worksheet.
              </div>
            ) : processedRows.length === 0 ? (
              <div className="p-12 text-center">
                <Search size={28} className="mx-auto text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No matching records
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Try changing your search or filter.
                </p>
              </div>
            ) : (
              <>

                <div className="max-w-full overflow-x-auto">
                  <table className="w-full min-w-max border-collapse text-left text-sm">

                    <thead className="bg-slate-50">
                      <tr>

                        <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          #
                        </th>

                        {columnNames.map((column) => (
                          <th
                            key={column}
                            className="border-b border-slate-200 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                          >
                            <button
                              type="button"
                              onClick={() => handleSort(column)}
                              className="inline-flex items-center gap-2 whitespace-nowrap transition hover:text-blue-600"
                            >
                              {column}

                              {sortConfig.column === column ? (
                                sortConfig.direction === "asc" ? (
                                  <ArrowUp size={14} />
                                ) : (
                                  <ArrowDown size={14} />
                                )
                              ) : (
                                <ArrowUpDown
                                  size={14}
                                  className="opacity-40"
                                />
                              )}
                            </button>
                          </th>
                        ))}

                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {paginatedRows.map((row, index) => (
                        <tr
                          key={`${row.sourceRowNumber ?? index}-${index}`}
                          className="transition hover:bg-blue-50/40"
                        >

                          <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-4 py-3 text-xs text-slate-400">
                            {row.sourceRowNumber ??
                              (page - 1) * pageSize + index + 1}
                          </td>

                          {columnNames.map((column) => (
                            <td
                              key={column}
                              className="max-w-xs truncate px-4 py-3 text-sm text-slate-700"
                              title={displayValue(row[column])}
                            >
                              {displayValue(row[column])}
                            </td>
                          ))}

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">

                    <span>
                      Showing{" "}
                      <strong className="text-slate-800">
                        {(page - 1) * pageSize + 1}
                        {"–"}
                        {Math.min(
                          page * pageSize,
                          processedRows.length
                        )}
                      </strong>{" "}
                      of{" "}
                      <strong className="text-slate-800">
                        {processedRows.length}
                      </strong>{" "}
                      records
                    </span>

                    <select
                      value={pageSize}
                      onChange={(event) => {
                        setPageSize(Number(event.target.value));
                        setPage(1);
                      }}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs"
                    >
                      {PAGE_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size} rows
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        setPage((current) => Math.max(1, current - 1))
                      }
                      disabled={page === 1}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <span className="text-xs text-slate-600">
                      Page <strong>{page}</strong> of {totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setPage((current) =>
                          Math.min(totalPages, current + 1)
                        )
                      }
                      disabled={page >= totalPages}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Next page"
                    >
                      <ChevronRight size={16} />
                    </button>

                  </div>
                </div>

              </>
            )}
          </section>

          {/* Column profiling */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <BarChart3 size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Column profiling
                  </h2>

                  <p className="text-xs text-slate-500">
                    Data quality overview for each column
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowProfiling((value) => !value)}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                {showProfiling ? "Hide profiling" : "Show profiling"}
              </button>
            </div>

            {showProfiling && (
              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Column</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Filled</th>
                      <th className="px-4 py-3 font-semibold">Empty</th>
                      <th className="px-4 py-3 font-semibold">Unique</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {profile.map((item) => (
                      <tr
                        key={item.name}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {item.name}
                        </td>

                        <td className="px-4 py-3">
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                            {item.type}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-emerald-700">
                          {item.filled}
                        </td>

                        <td className="px-4 py-3 text-amber-700">
                          {item.empty}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.unique}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
              <p className="text-xs leading-5 text-slate-500">
                Profiling is calculated from the available preview rows
                only (up to 200 rows per worksheet). It does not represent
                a full-file data quality report.
              </p>
            </div>

          </section>

        </>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center">

          <FileSpreadsheet
            size={30}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-3 font-semibold text-slate-800">
            Preview unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            This file may not contain a readable worksheet.
          </p>

        </section>
      )}
    </div>
  );
}

export default DataExplorerPage;
