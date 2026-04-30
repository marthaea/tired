import { useState, useRef } from 'react'
import emailjs from '@emailjs/browser'

// ─────────────────────────────────────────────────────────────
// SETUP INSTRUCTIONS (one-time, 5 minutes):
// 1. Go to https://www.emailjs.com and create a free account
// 2. Add an Email Service (Gmail works great) → copy Service ID
// 3. Create an Email Template with these variables:
//      {{from_name}}, {{from_email}}, {{message}}, {{to_name}}
//    → copy Template ID
// 4. Go to Account → Public Key → copy it
// 5. Replace the three constants below with your real values
// ─────────────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID'
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID'
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY'

export default function ContactForm({ onClose }) {
  const formRef = useRef(null)
  const [fields, setFields]   = useState({ name: '', email: '', message: '' })
  const [status, setStatus]   = useState('idle') // idle | sending | success | error
  const [errors, setErrors]   = useState({})

  const validate = () => {
    const e = {}
    if (!fields.name.trim())    e.name    = 'Name is required'
    if (!fields.email.trim())   e.email   = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(fields.email)) e.email = 'Invalid email'
    if (!fields.message.trim()) e.message = 'Message is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setStatus('sending')

    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        formRef.current,
        EMAILJS_PUBLIC_KEY
      )
      setStatus('success')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  const handleChange = (field) => (e) => {
    setFields(f => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors(err => ({ ...err, [field]: null }))
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">

        {/* Header */}
        <div style={{
          padding: '1.5rem 1.5rem 0',
          borderBottom: '1px solid rgba(255,184,0,0.1)',
          paddingBottom: '1rem',
          marginBottom: '1.5rem',
        }}>
          {/* Kente strip */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:'3px', background:'repeating-linear-gradient(90deg,#FFB800 0,#FFB800 10px,#FF4500 10px,#FF4500 18px,#7A3A10 18px,#7A3A10 24px,#FFB800 24px,#FFB800 34px,#030201 34px,#030201 42px)', borderRadius:'6px 6px 0 0' }} />

          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', fontWeight:700, color:'var(--cream)', letterSpacing:'0.06em' }}>
                Let's Talk
              </div>
              <div style={{ fontFamily:'var(--font-body)', fontSize:'0.65rem', color:'var(--muted)', letterSpacing:'0.18em', textTransform:'uppercase', marginTop:'0.25rem' }}>
                I usually reply within 24 hours
              </div>
            </div>
            <button onClick={onClose} style={{ background:'none', border:'1px solid rgba(255,184,0,0.2)', borderRadius:'50%', width:'32px', height:'32px', color:'var(--muted)', fontSize:'1rem', display:'flex', alignItems:'center', justifyContent:'center', cursor:'none', transition:'border-color 0.2s, color 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.5)'; e.currentTarget.style.color='var(--gold)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,184,0,0.2)'; e.currentTarget.style.color='var(--muted)' }}
            >×</button>
          </div>
        </div>

        {/* Success state */}
        {status === 'success' ? (
          <div style={{ padding:'2rem 1.5rem 2.5rem', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'1rem' }}>✦</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', color:'var(--gold)', marginBottom:'0.5rem' }}>Message Sent!</div>
            <div style={{ fontFamily:'var(--font-body)', fontSize:'0.75rem', color:'var(--cream-dim)', lineHeight:1.6 }}>
              Thank you for reaching out. I'll get back to you soon.
            </div>
            <button className="gold-btn" style={{ marginTop:'1.5rem' }} onClick={onClose}>Close</button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} style={{ padding:'0 1.5rem 1.5rem', display:'flex', flexDirection:'column', gap:'1rem' }}>

            {/* Name */}
            <div>
              <label style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold-dim)', display:'block', marginBottom:'0.4rem' }}>Your Name</label>
              <input name="from_name" className="gold-input" placeholder="Ada Okafor" value={fields.name} onChange={handleChange('name')} />
              {errors.name && <div style={{ fontSize:'0.6rem', color:'var(--terracotta)', marginTop:'0.3rem' }}>{errors.name}</div>}
            </div>

            {/* Email */}
            <div>
              <label style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold-dim)', display:'block', marginBottom:'0.4rem' }}>Email Address</label>
              <input name="from_email" type="email" className="gold-input" placeholder="ada@example.com" value={fields.email} onChange={handleChange('email')} />
              {errors.email && <div style={{ fontSize:'0.6rem', color:'var(--terracotta)', marginTop:'0.3rem' }}>{errors.email}</div>}
            </div>

            {/* Hidden to_name field for EmailJS template */}
            <input type="hidden" name="to_name" value="Martha" />

            {/* Message */}
            <div>
              <label style={{ fontFamily:'var(--font-body)', fontSize:'0.6rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold-dim)', display:'block', marginBottom:'0.4rem' }}>Message</label>
              <textarea name="message" className="gold-input" rows={4} placeholder="I'd love to collaborate on..." value={fields.message} onChange={handleChange('message')} />
              {errors.message && <div style={{ fontSize:'0.6rem', color:'var(--terracotta)', marginTop:'0.3rem' }}>{errors.message}</div>}
            </div>

            {status === 'error' && (
              <div style={{ fontSize:'0.68rem', color:'var(--terracotta)', padding:'0.6rem', background:'rgba(255,69,0,0.08)', border:'1px solid rgba(255,69,0,0.2)', borderRadius:'3px' }}>
                Something went wrong. Please check your EmailJS setup or try emailing directly.
              </div>
            )}

            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'0.5rem' }}>
              <button type="submit" className="gold-btn" disabled={status === 'sending'}>
                {status === 'sending' ? (
                  <><span style={{ animation:'spin 1s linear infinite', display:'inline-block' }}>◈</span> Sending…</>
                ) : (
                  <>Send Message ✦</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
