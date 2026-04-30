export default function CVButton() {
  return (
    <div className="cv-btn">
      <a
        href="/cv/martha-cv.pdf"
        download="Martha_Praise_Katusiime_CV.pdf"
        className="gold-btn"
        style={{ textDecoration: 'none', fontSize: '0.65rem' }}
        onMouseEnter={e => { document.querySelector('.cursor-dot')?.classList.add('hovering'); document.querySelector('.cursor-ring')?.classList.add('hovering') }}
        onMouseLeave={e => { document.querySelector('.cursor-dot')?.classList.remove('hovering'); document.querySelector('.cursor-ring')?.classList.remove('hovering') }}
      >
        <span style={{ fontSize: '0.8rem' }}>↓</span>
        Download CV
      </a>
    </div>
  )
}
