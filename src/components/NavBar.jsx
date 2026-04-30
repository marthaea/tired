import { useState } from 'react'

export default function NavBar({ skills, activeIndex, onNavClick, onContactClick }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:50, display:'flex', alignItems:'stretch', height:'var(--nav-h)', background:'rgba(5,3,2,0.9)', backdropFilter:'blur(12px)', borderBottom:'1px solid rgba(255,184,0,0.12)' }}>

        {/* Kente top strip */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'3px', background:'repeating-linear-gradient(90deg,#FFB800 0,#FFB800 10px,#FF4500 10px,#FF4500 18px,#7A3A10 18px,#7A3A10 24px,#FFB800 24px,#FFB800 34px,#030201 34px,#030201 42px)' }} />

        {/* Logo */}
        <div style={{ padding:'0 1.5rem', display:'flex', alignItems:'center', borderRight:'1px solid rgba(255,184,0,0.1)', flexShrink:0 }}>
          <span style={{ fontFamily:'var(--font-display)', fontSize:'0.85rem', fontWeight:700, letterSpacing:'0.15em', color:'var(--gold)' }}>MPK</span>
        </div>

        {/* Desktop nav items */}
        <div style={{ display:'flex', flex:1, alignItems:'stretch', overflowX:'auto' }} className="desktop-nav">
          {skills.map((skill, i) => {
            const isActive = i === activeIndex
            return (
              <button key={skill.id} onClick={() => onNavClick(i)} style={{ background: isActive ? 'rgba(255,184,0,0.07)' : 'none', border:'none', borderRight:'1px solid rgba(255,184,0,0.07)', padding:'0 1.2rem', cursor:'none', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'3px', position:'relative', transition:'background 0.25s', flexShrink:0 }}
                onMouseEnter={e => { document.querySelector('.cursor-dot')?.classList.add('hovering'); document.querySelector('.cursor-ring')?.classList.add('hovering') }}
                onMouseLeave={e => { document.querySelector('.cursor-dot')?.classList.remove('hovering'); document.querySelector('.cursor-ring')?.classList.remove('hovering') }}
              >
                <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.65rem', color: isActive ? 'var(--gold)' : 'var(--muted)', transition:'color 0.3s' }}>{skill.symbol}</span>
                <span style={{ fontFamily:'var(--font-body)', fontSize:'0.55rem', fontWeight: isActive ? 700 : 400, letterSpacing:'0.18em', textTransform:'uppercase', color: isActive ? 'var(--cream)' : 'var(--muted)', transition:'color 0.3s', whiteSpace:'nowrap' }}>{skill.nav}</span>
                <div style={{ position:'absolute', bottom:0, left:'20%', right:'20%', height:'2px', background:'var(--gold)', borderRadius:'2px 2px 0 0', transform: isActive ? 'scaleX(1)' : 'scaleX(0)', transition:'transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94)', transformOrigin:'center' }} />
              </button>
            )
          })}
        </div>

        {/* Right side: status + contact + hamburger */}
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0 1.2rem', borderLeft:'1px solid rgba(255,184,0,0.1)', flexShrink:0 }}>

          {/* Open to work badge */}
          <div style={{ display:'flex', alignItems:'center', gap:'5px', padding:'4px 10px', background:'rgba(184,67,26,0.12)', border:'1px solid rgba(184,67,26,0.3)', borderRadius:'20px' }} className="status-badge">
            <div style={{ width:'5px', height:'5px', background:'#FF6B35', borderRadius:'50%', animation:'pulseGold 1.8s ease-in-out infinite' }} />
            <span style={{ fontFamily:'var(--font-body)', fontSize:'0.52rem', fontWeight:600, letterSpacing:'0.18em', textTransform:'uppercase', color:'#FF8C5A' }}>Open to work</span>
          </div>

          {/* Contact button */}
          <button onClick={onContactClick} className="gold-btn" style={{ fontSize:'0.58rem', padding:'6px 14px', flexShrink:0 }}
            onMouseEnter={() => { document.querySelector('.cursor-dot')?.classList.add('hovering'); document.querySelector('.cursor-ring')?.classList.add('hovering') }}
            onMouseLeave={() => { document.querySelector('.cursor-dot')?.classList.remove('hovering'); document.querySelector('.cursor-ring')?.classList.remove('hovering') }}
          >
            Contact ✦
          </button>

          {/* Hamburger — mobile only */}
          <button onClick={() => setMenuOpen(o => !o)} style={{ display:'none', background:'none', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'4px', padding:'6px 8px', cursor:'auto', flexDirection:'column', gap:'4px', alignItems:'center', justifyContent:'center' }} className="hamburger"
            onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,184,0,0.5)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,184,0,0.2)'}
          >
            {[0,1,2].map(i => (
              <div key={i} style={{ width:'18px', height:'2px', background:'var(--gold)', borderRadius:'1px', transition:'all 0.3s',
                transform: menuOpen ? (i===0?'rotate(45deg) translateY(6px)':i===2?'rotate(-45deg) translateY(-6px)':'scaleX(0)') : 'none',
                opacity: menuOpen && i===1 ? 0 : 1,
              }} />
            ))}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div style={{ position:'fixed', top:'var(--nav-h)', left:0, right:0, zIndex:48, background:'rgba(5,3,2,0.97)', borderBottom:'1px solid rgba(255,184,0,0.15)', display:'flex', flexDirection:'column', backdropFilter:'blur(12px)', animation:'fadeSlideDown 0.25s ease forwards' }}>
          {skills.map((skill, i) => (
            <button key={skill.id} onClick={() => { onNavClick(i); setMenuOpen(false) }} style={{ background: i===activeIndex ? 'rgba(255,184,0,0.07)' : 'none', border:'none', borderBottom:'1px solid rgba(255,184,0,0.07)', padding:'1rem 1.5rem', cursor:'auto', display:'flex', alignItems:'center', gap:'1rem', textAlign:'left' }}>
              <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.8rem', color:'var(--gold)' }}>{skill.symbol}</span>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:'0.8rem', fontWeight:600, color:'var(--cream)', letterSpacing:'0.1em', textTransform:'uppercase' }}>{skill.nav}</div>
                <div style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', color:'var(--muted)', marginTop:'2px' }}>{skill.tagline}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger   { display: flex !important; }
          .status-badge { display: none !important; }
        }
      `}</style>
    </>
  )
}
