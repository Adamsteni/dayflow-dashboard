function StatCard({ icon: Icon, value, label, onClick, isActive }) {
  return (
    <button
      type="button"
      className={`stat-card ${isActive ? 'is-active' : ''}`}
      onClick={onClick}
    >
      <span className="stat-icon-wrap" aria-hidden="true">
        <Icon size={22} />
      </span>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </button>
  )
}

export default StatCard
