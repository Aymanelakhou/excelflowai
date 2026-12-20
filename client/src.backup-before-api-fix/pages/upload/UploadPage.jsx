import { useRef, useState } from 'react'
import { Upload, FileText, FileSpreadsheet, File, X, Trash2 } from 'lucide-react'

const acceptedTypes = '.pdf,.csv,.doc,.docx,.xls,.xlsx'

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getFileIcon(fileName) {
  const extension = fileName.split('.').pop().toLowerCase()

  if (['csv', 'xls', 'xlsx'].includes(extension)) {
    return FileSpreadsheet
  }

  if (['pdf', 'doc', 'docx'].includes(extension)) {
    return FileText
  }

  return File
}

function UploadPage() {
  const [selectedFiles, setSelectedFiles] = useState([])
  const inputRef = useRef(null)

  function handleFileChange(event) {
    const newFiles = Array.from(event.target.files || [])

    setSelectedFiles((currentFiles) => {
      const combined = [...currentFiles, ...newFiles]
      return combined.filter(
        (file, index, files) =>
          files.findIndex(
            (item) => item.name === file.name && item.size === file.size
          ) === index
      )
    })

    // باش نقدر نختار نفس الملف مرة أخرى إذا حيدتو
    event.target.value = ''
  }

  function removeFile(indexToRemove) {
    setSelectedFiles((files) =>
      files.filter((_, index) => index !== indexToRemove)
    )
  }

  function clearFiles() {
    setSelectedFiles([])
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Upload Files</h1>
        <p className="mt-2 text-slate-500">
          Add your documents and spreadsheets to ExcelFlow AI.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 px-6 py-12 text-center transition hover:border-blue-500 hover:bg-blue-50"
        >
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Upload size={26} />
          </span>

          <span className="text-lg font-semibold text-slate-800">
            Click to choose files
          </span>
          <span className="mt-2 text-sm text-slate-500">
            PDF, CSV, Word, and Excel files
          </span>
          <span className="mt-1 text-xs text-slate-400">
            You can select multiple files
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={acceptedTypes}
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        {selectedFiles.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-800">
                Selected files ({selectedFiles.length})
              </h2>

              <button
                type="button"
                onClick={clearFiles}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
              >
                <Trash2 size={16} />
                Clear all
              </button>
            </div>

            <div className="space-y-2">
              {selectedFiles.map((file, index) => {
                const Icon = getFileIcon(file.name)

                return (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <Icon size={20} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      aria-label={`Remove ${file.name}`}
                      className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadPage