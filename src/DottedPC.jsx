import React, { useEffect, useRef, useState } from 'react'

export default function DottedPC({ pointCount = 34000, mobilePointCount = 10000, rotationSpeed = .22, dotSize = 1.25, modelPath }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const element = host.current
    let cancelled = false
    let dispose
    let observer
    let idleId
    let delayId
    setReady(false)

    async function start() {
      try {
        const { mountDottedPC } = await import('./dottedPCScene.js')
        if (cancelled) return
        dispose = await mountDottedPC(element, { pointCount, mobilePointCount, rotationSpeed, dotSize, modelPath, onReady: () => !cancelled && setReady(true), onFailure: () => !cancelled && setReady(false) })
        if (cancelled) dispose?.()
      } catch {
        // The poster stays visible if WebGL or the renderer cannot load.
        if (!cancelled) setReady(false)
      }
    }

    function schedule() {
      observer?.disconnect()
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(start, { timeout: 1200 })
      else delayId = window.setTimeout(start, 100)
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) schedule() }, { rootMargin: '100px' })
      observer.observe(element)
    } else schedule()

    return () => {
      cancelled = true
      observer?.disconnect()
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      clearTimeout(delayId)
      dispose?.()
    }
  }, [pointCount, mobilePointCount, rotationSpeed, dotSize, modelPath, mobile])

  return <div ref={host} className={ready ? 'hero-computer pc-ready' : 'hero-computer'} aria-hidden="true">
    <img className="pc-poster" src={`${import.meta.env.BASE_URL}dotted-pc.png`} alt="" width="640" height="640" decoding="async" />
  </div>
}
