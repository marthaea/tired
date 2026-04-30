import { useEffect, useState } from 'react'

export default function TransitionFlash({ activeIndex }) {
  const [flashing, setFlashing] = useState(false)
  const prevIndex = usePrevious(activeIndex)

  useEffect(() => {
    if (prevIndex === undefined || prevIndex === activeIndex) return
    setFlashing(true)
    const id = setTimeout(() => setFlashing(false), 500)
    return () => clearTimeout(id)
  }, [activeIndex])

  if (!flashing) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      pointerEvents: 'none',
      background: 'linear-gradient(135deg, rgba(255,184,0,0.08) 0%, rgba(255,69,0,0.05) 100%)',
      animation: 'flashGold 0.5s ease forwards',
    }} />
  )
}

function usePrevious(value) {
  const [prev, setPrev] = useState(undefined)
  const [curr, setCurr] = useState(value)
  if (curr !== value) {
    setPrev(curr)
    setCurr(value)
  }
  return prev
}
