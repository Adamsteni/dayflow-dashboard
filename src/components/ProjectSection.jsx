function ProjectSection({ title, count, subtitle, variant = 'elevated', action, headerClassName = '', children }) {
  const isCustomTitle = typeof title !== 'string'

  return (
    <section className={`project-section project-section--${variant}`}>
      <div className={`section-header ${headerClassName}`}>
        <div>
          <div className="section-title-group">
            {isCustomTitle ? (
              <div className="section-title section-title-custom">{title}</div>
            ) : (
              <h2 className="section-title">{title}</h2>
            )}
            {typeof count === 'number' && <span className="section-count">{count}</span>}
          </div>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {action}
      </div>

      <div className="section-content">{children}</div>
    </section>
  )
}

export default ProjectSection
