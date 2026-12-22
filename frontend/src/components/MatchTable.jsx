function formatScore(score) {
  return `${Math.round(Math.min(1, Math.max(0, Number(score) || 0)) * 100)}%`
}

// Lists matched sentence pairs and highlights very close matches.
function MatchTable({ matches }) {
  return (
    <div className="matches-section">
      <div className="matches-heading">
        <h5>Matched sentences</h5>
        {matches.length > 0 && <span>{matches.length} found</span>}
      </div>
      {matches.length ? (
        <div className="match-table-wrap">
          <table className="match-table">
            <thead>
              <tr>
                <th scope="col">Your text</th>
                <th scope="col">Score</th>
                <th scope="col">Source text</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((match, index) => (
                <tr
                  key={`${match.query_sentence}-${index}`}
                  className={match.score >= 0.9 ? 'high-match' : ''}
                >
                  <td>{match.query_sentence}</td>
                  <td className="match-score">{formatScore(match.score)}</td>
                  <td>{match.ref_sentence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="no-matches">No matching sentences</p>
      )}
    </div>
  )
}

export default MatchTable
