
import { useRef, useState } from 'react'
import {
  UploadCloud,
  FileSpreadsheet,
  File,
  X,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HardDrive,
} from 'lucide-react'

import { uploadFile } from '../../services/api'

const ACCEPTED_EXTENSIONS = ['csv', 'xlsx']
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024
const CURRENT_API_LIMIT = 10 * 1024 * 1024

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`
}

function getFileIcon(name) {
  const extension = name.split('.').pop().toLowerCase()
  return ACCEPTED_EXTENSIONS.includes(extension)
    ? FileSpreadsheet
    : File
}

function UploadPage() {
  const inputRef = useRef(null)

  const [selectedFiles, setSelectedFiles] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')

  function addFiles(files) {
    const validFiles = []
    const errors = []

    for (const file of Array.from(files)) {
      const extension = file.name.split('.').pop().toLowerCase()

      if (!ACCEPTED_EXTENSIONS.includes(extension)) {
        errors.push(`${file.name}: Unsupported file format.`)
        continue
      }

      if (file.size === 0) {
        errors.push(`${file.name}: The file is empty.`)
        continue
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: Exceeds the 2 GB file size limit.`)
        continue
      }

      validFiles.push(file)
    }

    setSelectedFiles((current) => {
      const combined = [...current, ...validFiles]

      return combined.filter(
        (file, index, array) =>
          array.findIndex(
            (item) =>
              item.name === file.name &&
              item.size === file.size &&
              item.lastModified === file.lastModified
          ) === index
      )
    })

    setUploadError(errors.join('\n'))
    setUploadSuccess('')
  }

  function handleFileChange(event) {
    addFiles(event.target.files || [])
    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)

    if (!isUploading) {
      addFiles(event.dataTransfer.files)
    }
  }

  function removeFile(indexToRemove) {
    setSelectedFiles((files) =>
      files.filter((_, index) => index !== indexToRemove)
    )
  }

  function clearFiles() {
    setSelectedFiles([])
    setUploadError('')
    setUploadSuccess('')
  }

  async function handleUpload() {
    if (selectedFiles.length === 0 || isUploading) return

    setIsUploading(true)
    setUploadError('')
    setUploadSuccess('')

    let uploadedCount = 0
    const errors = []
    const successfulFiles = []

    try {
      for (const file of selectedFiles) {
        if (file.size > CURRENT_API_LIMIT) {
          errors.push(
            `${file.name}: Uploads larger than 10 MB will be available after chunked upload is enabled.`
          )
          continue
        }

        try {
          await uploadFile(file)
          uploadedCount++
          successfulFiles.push(file)
        } catch (error) {
          errors.push(`${file.name}: ${error.message}`)
        }
      }

      if (uploadedCount > 0) {
        setUploadSuccess(
          `${uploadedCount} file(s) uploaded successfully.`
        )

        setSelectedFiles((current) =>
          current.filter((file) => !successfulFiles.includes(file))
        )
      }

      if (errors.length > 0) {
        setUploadError(errors.join('\n'))
      }
    } finally {
      setIsUploading(false)
    }
  }

  const totalSize = selectedFiles.reduce(
    (total, file) => total + file.size,
    0
  )

  const smallFilesCount = selectedFiles.filter(
    (file) => file.size <= CURRENT_API_LIMIT
  ).length

  const largeFilesCount = selectedFiles.length - smallFilesCount

  return (
    <div className="w-full min-w-0 space-y-7">

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <UploadCloud size={17} />
          <span className="font-medium">File Management</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          File Upload Center
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
          Upload your CSV and Excel files to start analyzing
          your data with ExcelFlow AI.
        </p>
      </div>

      {/* Upload area */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div
          onDragOver={(event) => {
            event.preventDefault()
            if (!isUploading) setIsDragging(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsDragging(false)
            }
          }}
          onDrop={handleDrop}
          className={`flex min-h-[250px] flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-10 text-center transition ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40'
          }`}
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <UploadCloud size={32} />
          </div>

          <h2 className="text-lg font-semibold text-slate-800">
            Drag and drop your files here
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            or select files from your computer
          </p>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="mt-5 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            Browse Files
          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            multiple
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
              CSV
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
              XLSX
            </span>
            <span className="flex items-center gap-1">
              <HardDrive size={14} />
              Up to 2 GB per file
            </span>
          </div>
        </div>

        {/* Notifications */}
        {uploadError && (
          <div
            role="alert"
            className="mt-4 flex gap-3 whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{uploadError}</p>
          </div>
        )}

        {uploadSuccess && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            <CheckCircle2 size={18} />
            {uploadSuccess}
          </div>
        )}
      </section>

      {/* Selected files */}
      {selectedFiles.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">
                Selected Files
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {selectedFiles.length} file(s) · {formatFileSize(totalSize)}
              </p>
            </div>

            <button
              type="button"
              onClick={clearFiles}
              disabled={isUploading}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>

          <div className="space-y-3">
            {selectedFiles.map((file, index) => {
              const Icon = getFileIcon(file.name)
              const isLarge = file.size > CURRENT_API_LIMIT

              return (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {file.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(file.size)}
                    </p>

                    <p className={`mt-1 text-xs ${
                      isLarge ? 'text-amber-600' : 'text-green-600'
                    }`}>
                      {isLarge
                        ? 'Waiting for chunked upload support'
                        : 'Ready for current upload system'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    disabled={isUploading}
                    aria-label={`Remove ${file.name}`}
                    className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <X size={19} />
                  </button>
                </div>
              )
            })}
          </div>

          {/* Upload summary */}
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">
                Files ready for the current API
              </span>
              <strong className="text-slate-900">
                {smallFilesCount}
              </strong>
            </div>

            <div className="mt-2 flex justify-between text-sm">
              <span className="text-slate-600">
                Files waiting for the new upload system
              </span>
              <strong className="text-amber-600">
                {largeFilesCount}
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={isUploading || smallFilesCount === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={19} />
                Upload Compatible Files
              </>
            )}
          </button>

          {largeFilesCount > 0 && (
            <p className="mt-3 text-center text-xs text-amber-700">
              Files larger than 10 MB will be available for upload
              after the Chunked Upload system is enabled.
            </p>
          )}
        </section>
      )}

      {/* Information */}
      <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-600" />
        <div>
          <p className="text-sm font-semibold text-blue-900">
            Upload Information
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-800">
            The file selection limit is 2 GB per file.
            Actual uploads of large files will be enabled
            after the chunked upload system is implemented.
          </p>
        </div>
      </div>

    </div>
  )
}

export default UploadPage
