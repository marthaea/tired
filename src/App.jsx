import { useEffect, useRef, useState, useCallback } from 'react'
import AvatarScene from './components/AvatarScene'
import NavBar from './components/NavBar'
import SkillPanel from './components/SkillPanel'
import ContactForm from './components/ContactForm'
import ProjectModal from './components/ProjectModal'
import SoundManager from './components/SoundManager'
import CVButton from './components/CVButton'
import TransitionFlash from './components/TransitionFlash'
import { SKILLS } from './data/skills'

// Typing animation hook
function useTypingEffect(text, speed = 55, started = true) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    if (!started) { setDisplayed(''); return }
    setDisplayed('')
    let i = 0
    const id = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) clearInterval(id)
    }, speed)
    return () => clearInterval(id)
  }, [text, started])
  return displayed
}

export default function App() {
  const [activeIndex, setActiveIndex]     = useState(0)
  const [loaded, setLoaded]               = useState(false)
  const [loadedCount, setLoadedCount]     = useState(0)
  const [totalModels, setTotalModels]     = useState(SKILLS.length)
  const [cursorPos, setCursorPos]         = useState({ x: -200, y: -200 })
  const [showContact, setShowContact]     = useState(false)
  const [activeProject, setActiveProject] = useState(null)
  const [soundEnabled, setSoundEnabled]   = useState(false)
  const scrollRef = useRef(null)
  const ticking   = useRef(false)

  const currentSkill  = SKILLS[activeIndex] ?? SKILLS[0]
  const isConnectPage = currentSkill?.id === 'connect'
  const allLoaded     = loadedCount >= totalModels
  const totalSections = Math.min(SKILLS.length, totalModels)

  // Typing effect — runs when on Connect section
  const typedText = useTypingEffect(
    'Developer. Designer. Animator. Author. Co-Founder.',
    60,
    isConnectPage
  )

  // Cursor
  useEffect(() => {
    const move = e => setCursorPos({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  // Scroll → index
  const handleScroll = useCallback(() => {
    if (ticking.current) return
    ticking.current = true
    requestAnimationFrame(() => {
      const el = scrollRef.current
      if (!el) { ticking.current = false; return }
      const progress = Math.min(el.scrollTop / (el.scrollHeight - el.clientHeight), 1)
      const idx = Math.min(Math.floor(progress * totalModels), totalModels - 1)
      setActiveIndex(idx)
      ticking.current = false
    })
  }, [totalModels])

  const handleNavClick = useCallback(i => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: ((i + 0.5) / totalModels) * (el.scrollHeight - el.clientHeight), behavior: 'smooth' })
  }, [totalModels])

  const handleLoad = useCallback(total => {
    setTotalModels(total); setLoaded(true); setLoadedCount(1)
  }, [])

  const handleProgressUpdate = useCallback((count, total) => {
    setLoadedCount(count); setTotalModels(total)
  }, [])

  // Close modals on Escape
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') { setShowContact(false); setActiveProject(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      {/* Custom cursor — desktop only */}
      <div className="cursor-dot"  style={{ left: cursorPos.x, top: cursorPos.y }} />
      <div className="cursor-ring" style={{ left: cursorPos.x, top: cursorPos.y }} />

      {/* Sound */}
      <SoundManager activeIndex={activeIndex} enabled={soundEnabled} />

      {/* Transition flash */}
      <TransitionFlash activeIndex={activeIndex} />

      {/* 3D canvas */}
      <div style={{ position:'fixed', inset:0, zIndex:0, background:'radial-gradient(ellipse 65% 70% at 45% 85%, #1C0A02 0%, #030201 100%)' }}>
        <div className="afro-texture" />
        <AvatarScene activeIndex={activeIndex} onLoad={handleLoad} onProgressUpdate={handleProgressUpdate} />
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', background:'radial-gradient(ellipse 70% 72% at 42% 52%, transparent 25%, rgba(3,2,1,0.78) 100%)' }} />
      </div>

      {/* Giant background title */}
      <div key={`bgtitle-${activeIndex}`} className="bg-title-wrap" style={{ position:'fixed', bottom:'4vh', left:'50%', transform:'translateX(-50%)', zIndex:5, pointerEvents:'none', whiteSpace:'nowrap', animation:'fadeSlideUp 0.5s cubic-bezier(0.25,0.46,0.45,0.94) forwards' }}>
        <div className="bg-title-text" style={{ fontFamily:'var(--font-display)', fontWeight:900, fontSize:'clamp(5rem, 16vw, 14rem)', textTransform:'uppercase', letterSpacing:'-0.02em', lineHeight:0.85, color:'transparent', WebkitTextStroke:'1.5px rgba(255,184,0,0.1)', userSelect:'none' }}>
          {currentSkill.titleBig}
        </div>
      </div>

      {/* NavBar */}
      <NavBar
        skills={SKILLS.slice(0, totalSections)}
        activeIndex={activeIndex}
        onNavClick={handleNavClick}
        onContactClick={() => setShowContact(true)}
      />

      {/* Sound toggle */}
      <button
        className={`sound-btn ${soundEnabled ? 'active' : ''}`}
        onClick={() => setSoundEnabled(s => !s)}
        title={soundEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
      >
        <span style={{ fontSize:'0.9rem' }}>{soundEnabled ? '♪' : '♩'}</span>
        {soundEnabled ? 'Sound on' : 'Sound off'}
      </button>

      {/* Scroll driver */}
      <div ref={scrollRef} onScroll={handleScroll} style={{ position:'fixed', inset:0, overflowY:'scroll', zIndex:10 }}>
        <div style={{ height:`${(totalModels + 1) * 100}vh` }} />
      </div>

      {/* Left panel — desktop */}
      <div className="left-panel" style={{ position:'fixed', left:'2.5rem', top:'50%', transform:'translateY(-50%)', zIndex:30, pointerEvents:'none', paddingTop:'58px' }}>
        <div style={{ fontFamily:'var(--font-display)', fontWeight:900, fontSize:'clamp(4rem, 8vw, 7rem)', color:'rgba(255,184,0,0.07)', lineHeight:1, letterSpacing:'-0.02em', marginBottom:'-1rem', userSelect:'none' }}>
          {String(activeIndex + 1).padStart(2, '0')}
        </div>

        <div key={`lt-${activeIndex}`} style={{ animation:'fadeSlideUp 0.4s ease forwards' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.0rem, 1.8vw, 1.4rem)', fontWeight:700, color:'var(--cream)', letterSpacing:'0.1em', textTransform:'uppercase' }}>
            {currentSkill.title}
          </div>

          {/* Typing animation on Connect section */}
          {isConnectPage && (
            <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.62rem', color:'var(--gold)', marginTop:'0.4rem', letterSpacing:'0.06em', minHeight:'1.2em' }}>
              {typedText}
              <span style={{ animation:'blink 1s step-end infinite', marginLeft:'1px' }}>|</span>
            </div>
          )}

          <div style={{ width:'40px', height:'2.5px', background:'linear-gradient(to right, var(--gold), var(--terracotta))', borderRadius:'2px', marginTop:'0.5rem', marginBottom:'1rem', boxShadow:'0 0 8px rgba(255,184,0,0.4)' }} />
        </div>

        {/* Step dots */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.45rem' }}>
          {SKILLS.slice(0, totalSections).map((sk, i) => (
            <div key={sk.id} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
              <div style={{ width: i===activeIndex ? '28px' : '5px', height:'2px', background: i===activeIndex ? 'var(--gold)' : i<activeIndex ? 'rgba(255,184,0,0.3)' : 'var(--dim)', borderRadius:'2px', transition:'all 0.4s cubic-bezier(0.25,0.46,0.45,0.94)', opacity: i < loadedCount ? 1 : 0.35 }} />
              {i === activeIndex && (
                <span style={{ fontFamily:'var(--font-body)', fontSize:'0.55rem', fontWeight:600, letterSpacing:'0.22em', textTransform:'uppercase', color:'var(--gold-dim)', animation:'fadeSlideUp 0.3s ease forwards' }}>
                  {sk.nav}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Scroll hint */}
        <div style={{ marginTop:'2rem', display:'flex', alignItems:'center', gap:'8px', opacity: activeIndex===0 ? 0.7 : 0, transition:'opacity 0.5s ease' }}>
          <div style={{ width:'1px', height:'28px', background:'linear-gradient(to bottom, transparent, var(--gold-dim))' }} />
          <span style={{ fontFamily:'var(--font-body)', fontSize:'0.55rem', letterSpacing:'0.25em', textTransform:'uppercase', color:'var(--muted)' }}>Scroll</span>
        </div>

        {/* Social links */}
        <div style={{ marginTop:'2.5rem', display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {[
            { label:'marthakp.netlify.app',   url:'https://marthakp.netlify.app/' },
            { label:'github.com/marthaea',     url:'https://github.com/marthaea' },
            { label:'nexushavenn.netlify.app', url:'https://nexushavenn.netlify.app/' },
          ].map(link => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"
              style={{ fontFamily:'var(--font-mono)', fontSize:'0.55rem', letterSpacing:'0.08em', color:'var(--gold-dim)', textDecoration:'none', display:'flex', alignItems:'center', gap:'5px', transition:'color 0.2s', pointerEvents:'all' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--gold-dim)'}
            >
              <span style={{ opacity:0.4 }}>→</span>{link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Right panel — desktop */}
      <SkillPanel
        key={activeIndex}
        skill={currentSkill}
        index={activeIndex}
        total={totalSections}
        onProjectClick={setActiveProject}
      />

      {/* ── Mobile bottom sheet ── */}
      <div className="mobile-bottom-sheet">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.75rem' }}>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--cream)' }}>
              {currentSkill.title}
            </div>
            <div style={{ fontFamily:'var(--font-body)', fontStyle:'italic', fontSize:'0.7rem', color:'var(--gold)', marginTop:'2px' }}>
              "{currentSkill.tagline}"
            </div>
          </div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'2.5rem', fontWeight:900, color:'rgba(255,184,0,0.12)', lineHeight:1 }}>
            {String(activeIndex + 1).padStart(2,'0')}
          </div>
        </div>

        {/* Section dots */}
        <div style={{ display:'flex', gap:'5px', marginBottom:'0.85rem' }}>
          {SKILLS.slice(0, totalSections).map((_, i) => (
            <button key={i} onClick={() => handleNavClick(i)} style={{ width: i===activeIndex ? '24px' : '6px', height:'3px', background: i===activeIndex ? 'var(--gold)' : 'var(--dim)', borderRadius:'2px', border:'none', cursor:'auto', transition:'all 0.3s', padding:0 }} />
          ))}
        </div>

        {/* Tags */}
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.3rem', marginBottom:'0.75rem' }}>
          {currentSkill.tags.slice(0, 4).map(tag => (
            <span key={tag} style={{ fontFamily:'var(--font-body)', fontSize:'0.55rem', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--gold)', background:'rgba(255,184,0,0.1)', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'2px', padding:'2px 7px' }}>{tag}</span>
          ))}
        </div>

        {/* Project buttons */}
        <div style={{ display:'flex', gap:'0.5rem', overflowX:'auto', paddingBottom:'0.25rem' }}>
          {currentSkill.projects.map((p, i) => (
            <button key={i} onClick={() => setActiveProject(p)} style={{ flexShrink:0, background:'rgba(255,184,0,0.06)', border:`1px solid ${p.color}40`, borderRadius:'4px', padding:'6px 12px', color:'var(--cream)', fontFamily:'var(--font-display)', fontSize:'0.6rem', letterSpacing:'0.08em', textTransform:'uppercase', cursor:'auto', whiteSpace:'nowrap', transition:'background 0.2s' }}>
              {p.name} ↗
            </button>
          ))}
        </div>

        {/* Contact on mobile */}
        <button onClick={() => setShowContact(true)} className="gold-btn" style={{ marginTop:'0.75rem', width:'100%', justifyContent:'center', cursor:'auto', fontSize:'0.65rem' }}>
          Contact Martha ✦
        </button>
      </div>

      {/* Background loading pill */}
      {loaded && !allLoaded && (
        <div style={{ position:'fixed', bottom:'1.4rem', left:'50%', transform:'translateX(-50%)', zIndex:50, pointerEvents:'none', display:'flex', alignItems:'center', gap:'10px', background:'rgba(8,4,1,0.9)', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'20px', padding:'6px 16px', backdropFilter:'blur(10px)', animation:'fadeSlideUp 0.4s ease forwards' }}>
          <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:'var(--gold)', animation:'pulseGold 1.2s ease-in-out infinite' }} />
          <div style={{ width:'80px', height:'2px', background:'rgba(255,184,0,0.15)', borderRadius:'2px', overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${(loadedCount/totalModels)*100}%`, background:'linear-gradient(to right, var(--terracotta), var(--gold))', borderRadius:'2px', transition:'width 0.4s ease', boxShadow:'0 0 6px rgba(255,184,0,0.6)' }} />
          </div>
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.55rem', letterSpacing:'0.12em', color:'var(--gold-dim)' }}>
            {loadedCount}/{totalModels}
          </span>
        </div>
      )}

      {/* CV Download */}
      <CVButton />

      {/* Bottom progress bar */}
      <div style={{ position:'fixed', bottom:0, left:0, right:0, height:'2px', background:'var(--dim)', zIndex:40, pointerEvents:'none' }}>
        <div style={{ height:'100%', width:`${((activeIndex+1)/totalSections)*100}%`, background:'linear-gradient(to right, var(--terracotta), var(--gold))', transition:'width 0.5s cubic-bezier(0.25,0.46,0.45,0.94)', boxShadow:'0 0 8px rgba(255,184,0,0.6)' }} />
      </div>

      {/* Modals */}
      {showContact && <ContactForm onClose={() => setShowContact(false)} />}
      {activeProject && <ProjectModal project={activeProject} skillTitle={currentSkill.title} onClose={() => setActiveProject(null)} />}

      {/* Loading screen */}
      <div style={{ position:'fixed', inset:0, zIndex:999, background:'var(--bg)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'2rem', transition:'opacity 0.8s ease, visibility 0.8s ease', opacity: loaded ? 0 : 1, visibility: loaded ? 'hidden' : 'visible' }}>
        <div style={{ position:'relative', width:'80px', height:'80px', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', inset:0, border:'1px solid rgba(255,184,0,0.2)', borderTop:'2px solid var(--gold)', borderRadius:'50%', animation:'spin 1.2s linear infinite' }} />
          <div style={{ position:'absolute', inset:'14px', border:'1px solid rgba(255,69,0,0.15)', borderBottom:'2px solid var(--terracotta)', borderRadius:'50%', animation:'spin 1.7s linear infinite reverse' }} />
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'1.1rem', color:'var(--gold)' }}>◈</span>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.1rem, 2.5vw, 1.8rem)', fontWeight:700, letterSpacing:'0.2em', color:'var(--gold)', marginBottom:'0.4rem', textShadow:'0 0 30px rgba(255,184,0,0.5)' }}>
            MARTHA PRAISE KATUSIIME
          </div>
          <div style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.3em', textTransform:'uppercase', color:'var(--muted)' }}>
            Preparing your experience…
          </div>
        </div>
        <div style={{ display:'flex', gap:'6px' }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ width:'5px', height:'5px', borderRadius:'50%', background:'var(--gold)', animation:`pulseGold 1.2s ease-in-out ${i*0.25}s infinite` }} />
          ))}
        </div>
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'4px', background:'repeating-linear-gradient(90deg,#FFB800 0,#FFB800 12px,#FF4500 12px,#FF4500 22px,#7A3A10 22px,#7A3A10 30px,#FFB800 30px,#FFB800 42px,#030201 42px,#030201 52px)' }} />
      </div>
    </>
  )
}
