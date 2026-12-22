import MatchTable from './MatchTable'

const METRICS = [
  { key: 'tfidf', label: 'TF-IDF' },
  { key: 'shingle', label: 'N-gram' },
  { key: 'span', label: 'Sentence match' },
]

function formatScore(score) {
  return `${Math.round(Math.min(1, Math.max(0, Number(score) || 0)) * 100)}%`
}

// Summarizes one reference document and its sentence-level matches.
function SourceCard({ source }) {
  const metrics = source.metrics || {}

  return (
    <article className="source-card">
      <div className="source-card-heading">
        <div className="source-file-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M6.5 3.75h7l4 4v12.5h-11V3.75Z" />
            <path d="M13.5 3.75v4h4M9 13h6M9 16h6" />
          </svg>
        </div>
        <div className="source-title">
          <h4 title={source.source}>{source.source}</h4>
          <span>Reference document</span>
        </div>
        <div className="source-score">
          <strong>{formatScore(source.overall_score)}</strong>
          <span>overall match</span>
        </div>
      </div>

      <div className="metric-list" aria-label="Similarity metrics">
        {METRICS.map(({ key, label }) => {
          const value = Number(metrics[key]) || 0
          const width = Math.min(100, Math.max(0, value * 100))

          return (
            <div className="metric-row" key={key}>
              <span className="metric-label">{label}</span>
              <div className="metric-track" role="progressbar" aria-label={label} aria-valuenow={Math.round(width)} aria-valuemin="0" aria-valuemax="100">
                <span style={{ width: `${width}%` }} />
              </div>
              <span className="metric-value">{formatScore(value)}</span>
            </div>
          )
        })}
      </div>

      <MatchTable matches={source.matched_spans || []} />
    </article>
  )
}

export default SourceCard
