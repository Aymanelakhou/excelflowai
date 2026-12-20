import { Link } from 'react-router-dom'
import { Files, Search, Upload, SlidersHorizontal } from 'lucide-react'

function FilesPage() {
  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            My Files
          </h1>
          <p className="mt-2 text-slate-500">
            Manage and organize your uploaded files.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Upload size={18} />
          Upload files
        </Link>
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
            placeholder="Search files..."
            aria-label="Search files"
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <SlidersHorizontal size={17} />
          Filters
        </button>
      </div>

      {/* Empty state */}
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Files size={30} />
        </div>

        <h2 className="mt-5 text-lg font-semibold text-slate-900">
          No files yet
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
          Your uploaded files will appear here. Start by uploading an Excel,
          CSV, PDF, or Word document.
        </p>

        <Link
          to="/upload"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          <Upload size={17} />
          Upload your first file
        </Link>
      </div>
    </div>
  )
}

export default FilesPage