import { useRef, useState } from 'react'

const ACCEPTED_EXTENSIONS = ['.txt', '.pdf', '.docx']

// Handles document selection by browsing or dropping a supported file.
function UploadBox({ file, onFileChange, onCheck, loading }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState('')

  function chooseFile(selectedFile) {
    if (!selectedFile || loading) return
    const extension = selectedFile.name.slice(selectedFile.name.lastIndexOf('.')).toLowerCase()

    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      setFileError('Please choose a .txt, .pdf, or .docx file.')
      return
    }

    setFileError('')
    onFileChange(selectedFile)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    chooseFile(event.dataTransfer.files[0])
  }

  return (
    <section className="upload-panel" aria-labelledby="upload-title">
      <div className="upload-panel-heading">
        <div className="step-number">01</div>
        <div>
          <h2 id="upload-title">Upload your document</h2>
          <p>Choose a document to compare against the reference set.</p>
        </div>
      </div>

      <div
        className={`drop-zone${dragging ? ' is-dragging' : ''}${file ? ' has-file' : ''}`}
        onDragEnter={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
        }}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Choose or drop a .txt, .pdf, or .docx document"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.pdf,.docx"
          className="visually-hidden"
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            chooseFile(event.target.files[0])
            event.target.value = ''
          }}
          disabled={loading}
        />
        <div className="upload-icon" aria-hidden="true">
          {file ? (
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M7 3.75h7l4 4V20.25H7V3.75Z" />
              <path d="M14 3.75v4h4M9.5 13h6M9.5 16h6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
              <path d="M5 14.5v4.75h14V14.5" />
            </svg>
          )}
        </div>
        {file ? (
          <>
            <strong className="selected-file-name">{file.name}</strong>
            <span className="drop-hint">Click to choose a different file</span>
          </>
        ) : (
          <>
            <strong>Drop your file here, or <span>browse</span></strong>
            <span className="drop-hint">Supported formats: TXT, PDF, DOCX</span>
          </>
        )}
      </div>

      {fileError && <p className="file-error" role="alert">{fileError}</p>}

      <div className="upload-actions">
        <span className="privacy-note">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5 7V5a3 3 0 0 1 6 0v2" />
          </svg>
          Your document stays on your local checker
        </span>
        <button className="check-button" type="button" onClick={onCheck} disabled={!file || loading}>
          {loading ? (
            <>Checking<span className="button-spinner" aria-hidden="true" /></>
          ) : (
            <>
              Check document
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12m-5-5 5 5-5 5" />
              </svg>
            </>
          )}
        </button>
      </div>
    </section>
  )
}

export default UploadBox
