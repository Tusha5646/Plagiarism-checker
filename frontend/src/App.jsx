import { useState } from 'react'
import { API_URL } from './config'
import UploadBox from './components/UploadBox'
import ScoreGauge from './components/ScoreGauge'
import RiskBadge from './components/RiskBadge'
import SourceCard from './components/SourceCard'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function checkFile() {
    if (!file || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(`${API_URL}/check`, {
        method: 'POST',
        body: formData,
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.detail || `The check failed (HTTP ${response.status}).`)
      }

      if (
        typeof data?.overall_score !== 'number' ||
        !Array.isArray(data?.top_sources) ||
        typeof data?.risk_level !== 'string'
      ) {
        throw new Error('The server returned an unexpected response. Please try again.')
      }

      setResult(data)
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not connect to the checker. Make sure the backend is running at 127.0.0.1:8000.'
          : requestError.message || 'Something went wrong while checking this file.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M8 5.5h11l5 5V26H8V5.5Z" />
            <path d="M19 5.5v5h5M12 16h8M12 20h8" />
            <path d="m5 10 2-2m-2 2 2 2" />
          </svg>
        </div>
        <div>
          <p className="eyebrow">DOCUMENT SIMILARITY ANALYSIS</p>
          <h1>Plagiarism Checker</h1>
          <p className="page-subtitle">
            TF-IDF + n-gram + sentence matching, evaluated on a labeled test set
          </p>
        </div>
      </header>

      <section className="workspace" aria-label="Plagiarism check">
        <UploadBox
          file={file}
          onFileChange={(selectedFile) => {
            setFile(selectedFile)
            setResult(null)
            setError('')
          }}
          onCheck={checkFile}
          loading={loading}
        />

        {error && (
          <div className="error-message" role="alert">
            <span className="error-icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Comparing your document with the reference set…</span>
          </div>
        )}

        {result && (
          <section className="results-section" aria-labelledby="results-title">
            <div className="results-heading">
              <div>
                <p className="eyebrow">ANALYSIS COMPLETE</p>
                <h2 id="results-title">Your results</h2>
              </div>
              <span className="file-result-name">{file?.name}</span>
            </div>

            <div className="summary-card">
              <ScoreGauge score={result.overall_score} />
              <div className="summary-copy">
                <p className="summary-label">Overall similarity score</p>
                <RiskBadge risk={result.risk_level} />
                <p className="score-legend">
                  <span><i className="legend-dot high" /> High <b>≥ 0.45</b></span>
                  <span><i className="legend-dot medium" /> Medium <b>≥ 0.15</b></span>
                  <span><i className="legend-dot low" /> Low <b>&lt; 0.15</b></span>
                </p>
              </div>
              <div className="summary-note">
                <span className="note-icon" aria-hidden="true">i</span>
                <p>Similarity is an indicator for review, not a definitive judgment.</p>
              </div>
            </div>

            <div className="sources-heading">
              <div>
                <h3>Top matching sources</h3>
                <p>Breakdown of the closest documents in the reference set</p>
              </div>
              <span className="source-count">
                {result.top_sources.length} {result.top_sources.length === 1 ? 'source' : 'sources'}
              </span>
            </div>

            {result.top_sources.length ? (
              <div className="source-list">
                {result.top_sources.map((source, index) => (
                  <SourceCard key={`${source.source}-${index}`} source={source} />
                ))}
              </div>
            ) : (
              <div className="empty-sources">No matching sources were returned.</div>
            )}
          </section>
        )}
      </section>

      <footer className="page-footer">
        <span className="footer-dot" />
        Files are analyzed by your local checker
      </footer>
    </main>
  )
}

export default App
