// Displays the overall similarity as a circular progress gauge.
function ScoreGauge({ score }) {
  const normalizedScore = Math.min(1, Math.max(0, score))
  const percentage = Math.round(normalizedScore * 100)
  const circumference = 2 * Math.PI * 45

  return (
    <div
      className="score-gauge"
      role="img"
      aria-label={`Overall similarity score: ${percentage}%`}
    >
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <circle className="gauge-track" cx="55" cy="55" r="45" />
        <circle
          className="gauge-progress"
          cx="55"
          cy="55"
          r="45"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - normalizedScore)}
        />
      </svg>
      <div className="gauge-value">
        <strong>{percentage}<span>%</span></strong>
        <small>similarity</small>
      </div>
    </div>
  )
}

export default ScoreGauge
