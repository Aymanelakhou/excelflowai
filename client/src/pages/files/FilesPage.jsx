
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Files,
  Search,
  Upload,
  SlidersHorizontal,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  AlertCircle,
  Loader2,
  Eye,
  Trash2,
  X,
  CheckSquare,
  Square,
  Database,
  Table2,
} from 'lucide-react'

import {
  getMyFiles,
  getFilePreview,
  deleteMyFiles,
} from '../../services/api'

function formatFileSize(bytes) {
  const size = Number(bytes)

  if (!Number.isFinite(size) || size < 0) return 'Unknown size'
  if (size < 1024) return `${size} B`
  if (size < 1024 ** 2) return `${(size / 1024).toFixed(1)} KB`
  if (size < 1024 ** 3) return `${(size / 1024 ** 2).toFixed(1)} MB`

  return `${(size / 1024 ** 3).toFixed(2)} GB`
}

function formatDate(date) {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return 'Unknown date'

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsedDate)
}

function getFileExtension(file) {
  return (file.originalName || '').split('.').pop().toLowerCase()
}

function FilesPage() {
  const [files, setFiles] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [fileType, setFileType] = useState('all')
  const [selectedIds, setSelectedIds] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [activeSheet, setActiveSheet] = useState(0)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState('')

  async function loadFiles() {
    setIsLoading(true)
    setError('')

    try {
      const response = await getMyFiles()

      if (!response.success || !Array.isArray(response.files)) {
        throw new Error('Invalid response received from the server.')
      }

      setFiles(response.files)
      setSelectedIds([])
    } catch (err) {
      setError(err.message || 'Unable to load your files.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadFiles()
  }, [])

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const name = (file.originalName || '').toLowerCase()
      const extension = getFileExtension(file)

      const matchesSearch = name.includes(searchQuery.toLowerCase())
      const matchesType =
        fileType === 'all' || extension === fileType

      return matchesSearch && matchesType
    })
  }, [files, searchQuery, fileType])

  const visibleIds = filteredFiles.map((file) => file.id)

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id))

  function toggleSelection(fileId) {
    setSelectedIds((current) =>
      current.includes(fileId)
        ? current.filter((id) => id !== fileId)
        : [...current, fileId]
    )
  }

  function toggleSelectAll() {
    if (allVisibleSelected) {
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.includes(id))
      )
    } else {
      setSelectedIds((current) =>
        [...new Set([...current, ...visibleIds])]
      )
    }
  }

  async function handlePreview(fileId) {
    setPreview(null)
    setPreviewError('')
    setIsPreviewLoading(true)
    setActiveSheet(0)

    try {
      const response = await getFilePreview(fileId)

      if (!response.success || !response.preview) {
        throw new Error('Unable to load file preview.')
      }

      setPreview(response)
    } catch (err) {
      setPreviewError(err.message || 'Unable to preview this file.')
    } finally {
      setIsPreviewLoading(false)
    }
  }

  async function handleDelete() {
    if (selectedIds.length === 0 || isDeleting) return

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${selectedIds.length} selected file(s)?`
    )

    if (!confirmed) return

    setIsDeleting(true)
    setError('')

    try {
      const response = await deleteMyFiles(selectedIds)

      if (!response.success) {
        throw new Error(response.message || 'Unable to delete files.')
      }

      setFiles((current) =>
        current.filter((file) => !selectedIds.includes(file.id))
      )

      setSelectedIds([])
    } catch (err) {
      setError(err.message || 'Unable to delete selected files.')
    } finally {
      setIsDeleting(false)
    }
  }

  const currentSheet = preview?.preview?.sheets?.[activeSheet]
  const columns = currentSheet?.columns || []
  const rows = currentSheet?.rows || []

  return (
    <div className="w-full min-w-0 space-y-8">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            My Files
          </h1>

          <p className="mt-2 text-slate-500">
            Manage, preview and organize your Excel and CSV files.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadFiles}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <Link
            to="/upload"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Upload size={18} />
            Upload files
          </Link>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">

        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search files..."
            aria-label="Search files"
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
          />

          <select
            value={fileType}
            onChange={(event) => setFileType(event.target.value)}
            aria-label="Filter by file type"
            className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm font-medium text-slate-600 outline-none transition focus:border-blue-400 sm:w-40"
          >
            <option value="all">All files</option>
            <option value="xlsx">Excel (XLSX)</option>
            <option value="csv">CSV</option>
          </select>
        </div>
      </div>

      {/* Error state */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={19} />
            File Manager Error
          </div>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading your files...
          </p>
        </div>
      )}

      {/* Files list */}
      {!isLoading && !error && files.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-900">
                Uploaded Files
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredFiles.length} of {files.length} file(s)
              </p>
            </div>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Trash2 size={17} />
                )}
                Delete Selected ({selectedIds.length})
              </button>
            )}
          </div>

          {filteredFiles.length > 0 ? (
            <>
              {/* Select all */}
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  aria-label="Select all visible files"
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />

                <span className="text-xs font-semibold text-slate-600">
                  Select all visible files
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredFiles.map((file) => {
                  const extension = getFileExtension(file)
                  const isExcel = extension === 'xlsx'
                  const isSelected = selectedIds.includes(file.id)

                  return (
                    <div
                      key={file.id}
                      className={`flex min-w-0 flex-wrap items-center gap-3 p-4 transition sm:flex-nowrap ${
                        isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelection(file.id)}
                        aria-label={`Select ${file.originalName}`}
                        className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        {isExcel ? (
                          <FileSpreadsheet size={22} />
                        ) : (
                          <FileText size={22} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {file.originalName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {extension.toUpperCase()} · {formatFileSize(file.size)}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-500">
                          Uploaded on
                        </p>

                        <p className="mt-1 text-sm text-slate-700">
                          {formatDate(file.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePreview(file.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="p-10 text-center">
              <Files size={28} className="mx-auto text-slate-400" />

              <p className="mt-3 font-medium text-slate-700">
                No matching files
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Try another search term or file type.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Empty state */}
      {!isLoading && !error && files.length === 0 && (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Files size={30} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            No files yet
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Your uploaded files will appear here. Start by uploading an Excel or CSV file.
          </p>

          <Link
            to="/upload"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Upload size={17} />
            Upload your first file
          </Link>
        </div>
      )}

      {/* Preview modal */}
      {(isPreviewLoading || preview || previewError) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreview(null)
              setPreviewError('')
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Database size={22} />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-slate-900">
                    {preview?.file?.originalName || 'File Preview'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    ExcelFlow Data Preview
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreview(null)
                  setPreviewError('')
                }}
                aria-label="Close preview"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={21} />
              </button>
            </div>

            {isPreviewLoading ? (
              <div className="flex min-h-80 flex-col items-center justify-center">
                <Loader2 size={35} className="animate-spin text-blue-600" />
                <p className="mt-4 text-sm text-slate-500">
                  Reading your file...
                </p>
              </div>
            ) : previewError ? (
              <div className="p-10 text-center">
                <AlertCircle size={35} className="mx-auto text-red-500" />
                <p className="mt-4 font-semibold text-red-700">
                  Preview failed
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {previewError}
                </p>
              </div>
            ) : preview && (
              <>
                {/* File information */}
                <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50 p-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">File type</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {preview.preview.fileType.toUpperCase()}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Worksheets</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {preview.preview.sheetCount}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">File size</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatFileSize(preview.file.size)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Uploaded</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatDate(preview.file.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Worksheet tabs */}
                {preview.preview.sheets.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-5 py-3">
                    {preview.preview.sheets.map((sheet, index) => (
                      <button
                        key={`${sheet.name}-${index}`}
                        type="button"
                        onClick={() => setActiveSheet(index)}
                        className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                          activeSheet === index
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {sheet.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Sheet details */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-slate-800">
                      <Table2 size={18} className="text-blue-600" />
                      {currentSheet?.name || 'Dataset'}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {currentSheet?.rowCount ?? 0} rows · {currentSheet?.columnCount ?? columns.length} columns
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    Showing {rows.length} of {currentSheet?.rowCount ?? rows.length} rows
                  </span>
                </div>

                {/* Data table */}
                <div className="min-h-48 flex-1 overflow-auto">
                  {columns.length > 0 ? (
                    <table className="min-w-full border-collapse text-left text-sm">
                      <thead className="sticky top-0 z-10 bg-slate-100">
                        <tr>
                          <th className="whitespace-nowrap border-b border-r border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600">
                            #
                          </th>

                          {columns.map((column, index) => (
                            <th
                              key={`${column}-${index}`}
                              className="whitespace-nowrap border-b border-r border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700"
                            >
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {rows.map((row, rowIndex) => (
                          <tr
                            key={rowIndex}
                            className="transition hover:bg-blue-50/50"
                          >
                            <td className="whitespace-nowrap border-b border-r border-slate-100 px-4 py-3 text-xs text-slate-400">
                              {row.sourceRowNumber ?? rowIndex + 1}
                            </td>

                            {columns.map((column, columnIndex) => {
                              const value = row[column]

                              return (
                                <td
                                  key={`${column}-${columnIndex}`}
                                  className="max-w-xs whitespace-nowrap border-b border-r border-slate-100 px-4 py-3 text-sm text-slate-700"
                                  title={
                                    value === null || value === undefined
                                      ? ''
                                      : String(value)
                                  }
                                >
                                  {value === null || value === undefined || value === ''
                                    ? <span className="text-slate-300">—</span>
                                    : String(value)}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-12 text-center text-sm text-slate-500">
                      This worksheet has no detectable columns or data.
                    </div>
                  )}
                </div>

                {currentSheet?.rowCount > rows.length && (
                  <div className="border-t border-slate-100 bg-amber-50 px-5 py-3 text-xs text-amber-800">
                    Preview is limited to the first {rows.length} rows. The original file remains unchanged.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default FilesPage
