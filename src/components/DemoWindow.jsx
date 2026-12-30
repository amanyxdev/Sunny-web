import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { project } from '../project'

const chapters = [
  { id: 'install', label: 'Install', time: 0 },
  { id: 'dashboard', label: 'Dashboard', time: 22 },
  { id: 'browse', label: 'Browse', time: 32 },
  { id: 'send', label: 'Send QR', time: 37 },
  { id: 'receive', label: 'Receive', time: 52 },
]

export default function DemoWindow() {
  const frameRef = useRef(null)
  const videoRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('install')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    if (frameRef.current) obs.observe(frameRef.current)
    return () => obs.disconnect()
  }, [])

  function seek(time, id) {
    setActive(id)
    setVisible(true)
    const v = videoRef.current
    if (!v) return
    v.currentTime = time
    v.play().catch(() => {})
  }

  function handleTime() {
    const v = videoRef.current
    if (!v) return
    let cur = chapters[0].id
    for (const c of chapters) {
      if (v.currentTime >= c.time - 0.4) cur = c.id
    }
    setActive(cur)
  }

  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const base = import.meta.env.BASE_URL

  return (
    <motion.section
      id="demo"
      className="shell demo"
      aria-label="Sunny terminal demo"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="terminal-frame" ref={frameRef}>
        <div className="terminal-bar">
          <span className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="terminal-title">sunny — demo</span>
          <span className="terminal-ver">{project.version}</span>
        </div>

        <div className="video-box">
          {visible && !failed ? (
            <video
              ref={videoRef}
              autoPlay={!reduced}
              muted
              loop={!reduced}
              playsInline
              controls
              preload="metadata"
              poster={`${base}demo-poster.jpg`}
              onTimeUpdate={handleTime}
              onError={() => setFailed(true)}
              aria-label="Sunny CLI demo video"
            >
              <source src={`${base}demo.mp4`} type="video/mp4" />
            </video>
          ) : (
            <img src={`${base}demo-poster.jpg`} alt="Sunny terminal dashboard" />
          )}
        </div>

        <div className="chapter-bar" role="tablist" aria-label="Demo chapters">
          {chapters.map(c => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active === c.id}
              className={active === c.id ? 'chapter active' : 'chapter'}
              onClick={() => seek(c.time, c.id)}
            >
              {active === c.id && (
                <motion.span
                  layoutId="chapter-pill"
                  className="chapter-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
