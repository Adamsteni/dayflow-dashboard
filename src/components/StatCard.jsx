function StatCard({ id, icon: Icon, value, label, onClick, isActive }) {
  return (
    <button
      type="button"
      className={`stat-card stat-card-${id} ${isActive ? 'is-active' : ''}`}
      onClick={onClick}
      aria-pressed={isActive}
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
