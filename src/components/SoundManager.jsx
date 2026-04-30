import { useEffect, useRef, useState } from 'react'

// Each section has a musical "mood" defined by:
// root note (Hz), chord intervals, tempo (BPM), waveform, reverb amount
const SECTION_SOUNDS = [
  { root: 110, intervals: [0,7,12],   bpm: 80,  wave: 'sine',     rev: 0.3, label: 'Dev' },      // Developer — deep pulse
  { root: 196, intervals: [0,4,7],    bpm: 70,  wave: 'sine',     rev: 0.5, label: 'Design' },   // Designer — warm triad
  { root: 164, intervals: [0,3,7,10], bpm: 60,  wave: 'triangle', rev: 0.7, label: 'Story' },    // Storyteller — minor mood
  { root: 130, intervals: [0,5,9],    bpm: 90,  wave: 'sine',     rev: 0.4, label: 'Anim' },     // Animator — energetic
  { root: 87,  intervals: [0,7,14],   bpm: 55,  wave: 'sine',     rev: 0.8, label: 'Nexus' },    // Founder — powerful low
  { root: 220, intervals: [0,4,7,11], bpm: 75,  wave: 'sine',     rev: 0.4, label: 'Academic' }, // Academic — focused
  { root: 174, intervals: [0,5,8],    bpm: 65,  wave: 'triangle', rev: 0.6, label: 'Art' },      // Artist — expressive
  { root: 98,  intervals: [0,7,12],   bpm: 100, wave: 'sawtooth', rev: 0.2, label: 'IT' },       // IT Pro — digital
  { root: 196, intervals: [0,4,9],    bpm: 68,  wave: 'sine',     rev: 0.6, label: 'Creative' }, // Creative — flowing
  { root: 261, intervals: [0,4,7],    bpm: 72,  wave: 'sine',     rev: 0.5, label: 'Connect' },  // Connect — open
]

function noteHz(root, semitones) {
  return root * Math.pow(2, semitones / 12)
}

export default function SoundManager({ activeIndex, enabled }) {
  const ctxRef      = useRef(null)
  const nodesRef    = useRef([])
  const gainRef     = useRef(null)
  const masterRef   = useRef(null)

  // Init audio context on first enable
  const initCtx = () => {
    if (ctxRef.current) return ctxRef.current
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    ctxRef.current = ctx
    masterRef.current = master
    return ctx
  }

  const stopAll = () => {
    nodesRef.current.forEach(n => { try { n.stop(); n.disconnect() } catch(e){} })
    nodesRef.current = []
  }

  const playSection = (index) => {
    const ctx = ctxRef.current
    if (!ctx || !masterRef.current) return
    stopAll()

    const cfg = SECTION_SOUNDS[index] ?? SECTION_SOUNDS[0]

    // Reverb (convolver with impulse)
    const convolver = ctx.createConvolver()
    const irLen = ctx.sampleRate * 2
    const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = irBuf.getChannelData(c)
      for (let i = 0; i < irLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2)
      }
    }
    convolver.buffer = irBuf

    const dryGain = ctx.createGain(); dryGain.gain.value = 1 - cfg.rev
    const wetGain = ctx.createGain(); wetGain.gain.value = cfg.rev
    convolver.connect(wetGain)
    dryGain.connect(masterRef.current)
    wetGain.connect(masterRef.current)

    // Play each chord tone as a slow oscillator
    cfg.intervals.forEach((semitone, i) => {
      const freq = noteHz(cfg.root, semitone)
      const osc  = ctx.createOscillator()
      const env  = ctx.createGain()

      osc.type = cfg.wave
      osc.frequency.value = freq

      // Slight detuning for richness
      osc.detune.value = (i % 2 === 0 ? 1 : -1) * 3

      env.gain.value = 0
      env.gain.linearRampToValueAtTime(0.04 / cfg.intervals.length, ctx.currentTime + 1.5)

      // Tremolo
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = cfg.bpm / 60 / 4
      lfoGain.gain.value = 0.008
      lfo.connect(lfoGain)
      lfoGain.connect(env.gain)
      lfo.start()

      osc.connect(env)
      env.connect(dryGain)
      env.connect(convolver)
      osc.start()

      nodesRef.current.push(osc, lfo)
    })
  }

  // Fade master in/out
  const fadeIn = () => {
    const ctx = ctxRef.current
    const m = masterRef.current
    if (!ctx || !m) return
    m.gain.cancelScheduledValues(ctx.currentTime)
    m.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.5)
  }

  const fadeOut = () => {
    const ctx = ctxRef.current
    const m = masterRef.current
    if (!ctx || !m) return
    m.gain.cancelScheduledValues(ctx.currentTime)
    m.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2)
  }

  useEffect(() => {
    if (!enabled) { fadeOut(); return }
    const ctx = initCtx()
    if (ctx.state === 'suspended') ctx.resume()
    playSection(activeIndex)
    fadeIn()
  }, [activeIndex, enabled])

  useEffect(() => {
    if (!enabled) { fadeOut(); setTimeout(stopAll, 1500) }
    else {
      const ctx = initCtx()
      if (ctx.state === 'suspended') ctx.resume()
      playSection(activeIndex)
      fadeIn()
    }
  }, [enabled])

  return null
}
