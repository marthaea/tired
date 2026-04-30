export default function ProjectModal({ project, skillTitle, onClose }) {
  if (!project) return null

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth:'620px' }}>

        {/* Color bar */}
        <div style={{ height:'4px', background:`linear-gradient(to right, ${project.color}, var(--gold))`, borderRadius:'6px 6px 0 0' }} />

        {/* Header */}
        <div style={{ padding:'1.5rem', borderBottom:'1px solid rgba(255,184,0,0.1)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.55rem', letterSpacing:'0.25em', color:'var(--gold-dim)', textTransform:'uppercase', marginBottom:'0.4rem' }}>
                {skillTitle}
              </div>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.2rem, 3vw, 1.7rem)', fontWeight:700, color:'var(--cream)', letterSpacing:'0.06em', textTransform:'uppercase' }}>
                {project.name}
              </h2>
            </div>
            <button onClick={onClose} style={{ background:'none', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'50%', width:'32px', height:'32px', color:'var(--muted)', fontSize:'1rem', display:'flex', alignItems:'center', justifyContent:'center', cursor:'none', flexShrink:0, transition:'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.5)'; e.currentTarget.style.color='var(--gold)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.2)'; e.currentTarget.style.color='var(--muted)' }}
            >×</button>
          </div>
        </div>

        <div style={{ padding:'1.5rem', display:'flex', flexDirection:'column', gap:'1.5rem' }}>

          {/* Stack badge */}
          <div style={{ display:'inline-flex', alignSelf:'flex-start', alignItems:'center', gap:'6px', padding:'5px 12px', background:'rgba(255,184,0,0.07)', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'20px' }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.6rem', color:'var(--gold)', letterSpacing:'0.1em' }}>⟨/⟩ {project.stack}</span>
          </div>

          {/* Description */}
          <div>
            <div style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold-dim)', marginBottom:'0.6rem' }}>About this project</div>
            <p style={{ fontFamily:'var(--font-body)', fontSize:'0.82rem', fontWeight:300, color:'var(--cream-dim)', lineHeight:1.8 }}>
              {project.desc}
            </p>
          </div>

          {/* What I did */}
          <div style={{ background:'rgba(255,184,0,0.04)', border:'1px solid rgba(255,184,0,0.1)', borderLeft:`3px solid ${project.color}`, borderRadius:'3px', padding:'1rem' }}>
            <div style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold-dim)', marginBottom:'0.5rem' }}>My role</div>
            <p style={{ fontFamily:'var(--font-body)', fontSize:'0.78rem', fontWeight:300, color:'var(--cream-dim)', lineHeight:1.7 }}>
              {project.role ?? 'Sole developer and designer — from concept to deployment. Responsible for architecture, UI design, development, and shipping.'}
            </p>
          </div>

          {/* CTA */}
          {project.url && (
            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-btn"
                style={{ textDecoration:'none', fontSize:'0.65rem' }}
              >
                View Live Project ↗
              </a>
              <button onClick={onClose} style={{ background:'none', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'3px', padding:'0.75rem 1.2rem', color:'var(--muted)', fontFamily:'var(--font-body)', fontSize:'0.65rem', letterSpacing:'0.12em', cursor:'none', transition:'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.45)'; e.currentTarget.style.color='var(--gold)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.2)'; e.currentTarget.style.color='var(--muted)' }}
              >
                Back to Portfolio
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
