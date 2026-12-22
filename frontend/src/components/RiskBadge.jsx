// Shows the backend's risk classification with its matching visual treatment.
function RiskBadge({ risk }) {
  const normalizedRisk = ['high', 'medium', 'low'].includes(risk?.toLowerCase())
    ? risk.toLowerCase()
    : 'unknown'

  return (
    <span className={`risk-badge risk-${normalizedRisk}`}>
      <span className="risk-indicator" />
      {normalizedRisk === 'unknown' ? 'Unclassified' : `${normalizedRisk} risk`}
    </span>
  )
}

export default RiskBadge
