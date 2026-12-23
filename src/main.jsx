import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { project } from './project'
import DottedPC from './DottedPC'
import './styles.css'

const navigation = [
  ['Features', '#features'],
  ['How it works', '#how-it-works'],
  ['Install', '#install'],
]

function Icon({ name, size = 18 }) {
  if (name === 'github') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.29-5.12-1.25-5.12-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.75 10.75 0 0 1 5.63 0c2.14-1.45 3.09-1.15 3.09-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/></svg>
  const paths = {
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    diagonal: <path d="M6 18 18 6M6 6h12v12"/>,
    down: <path d="M12 4v16m-6-6 6 6 6-6"/>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    terminal: <><rect x="3" y="4" width="18" height="16"/><path d="m7 9 3 3-3 3m6 0h4"/></>,
    swap: <path d="M3 8h17l-4-4m5 12H4l4 4"/>,
    folder: <path d="M3 6h7l2 3h9v11H3z"/>,
    qr: <><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0v3h3v4m4-7v3m0 4h-1M6 6h1m10 0h1M6 17h1"/></>,
    history: <><path d="M3 12a9 9 0 1 1 3 7M3 5v7h7m2-5v5l3 2"/></>,
    wifi: <><path d="M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0"/><circle cx="12" cy="20" r=".7"/></>,
    lock: <><rect x="5" y="10" width="14" height="11"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5zm-9 5v9l9 5 9-5V8m-9 5v9"/></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">{paths[name]}</svg>
}

function GithubLink({ className = '', children }) {
  return <a className={className} href={project.github} target="_blank" rel="noopener noreferrer"><Icon name="github"/>{children}<Icon name="diagonal" size={14}/></a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    function close(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])
  return <header className="header">
    <div className="shell nav relative">
      <a className="wordmark" href="#top" aria-label="Sunny home"><span className="mark" aria-hidden="true">&gt;_</span> sunny<span className="wordmark-dot">.</span></a>
      <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'} <span aria-hidden="true">{open ? '−' : '+'}</span></button>
      <nav id="main-nav" className={open ? 'navigation open' : 'navigation'} aria-label="Main navigation">
        {navigation.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <GithubLink className="button nav-github">GitHub</GithubLink>
      </nav>
    </div>
  </header>
}

function CommandBox({ command, label = 'shell', multiline = false }) {
  const [status, setStatus] = useState('')
  const timeout = useRef()
  const code = useRef(null)
  useEffect(() => () => clearTimeout(timeout.current), [])
  async function copy() {
    clearTimeout(timeout.current)
    try {
      await navigator.clipboard.writeText(command)
      setStatus('Copied')
      timeout.current = setTimeout(() => setStatus(''), 2000)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setStatus('Selected — copy manually')
      timeout.current = setTimeout(() => setStatus(''), 4000)
    }
  }
  return <div className={multiline ? 'command multiline' : 'command'}>
    <div className="command-content">
      <span className="prompt" aria-hidden="true">$</span>
      <code ref={code}>{command}</code>
    </div>
    <button type="button" className="copy-button" onClick={copy} aria-label={`Copy ${label} command`}><Icon name={status === 'Copied' ? 'check' : 'copy'} size={15}/><span>{status || 'Copy'}</span></button>
    <span className="sr-only" role="status">{status}</span>
  </div>
}

function Hero() {
  return <section id="top" className="hero shell">
    <div className="hero-copy">
      <div className="hero-kicker"><span className="status-dot"/> <span className="typed-label">OPEN SOURCE</span> <span className="divider">/</span> LOCAL FILE TRANSFER</div>
      <h1>Files to phone.<br/><span className="hero-muted">Straight from</span><br/>the terminal<span className="cursor" aria-hidden="true"/>.</h1>
      <p className="hero-description">Share files between your laptop and phone over local Wi-Fi. Pick, scan, done. Works both ways, with no app on your phone.</p>
      <div className="hero-install"><CommandBox command={project.install} label="install"/><p className="platform">Linux · macOS · no runtime dependencies</p></div>
      <div className="hero-actions flex flex-wrap"><GithubLink className="button primary">View on GitHub</GithubLink><a className="button secondary" href="#how-it-works">See how it works <Icon name="down" size={16}/></a></div>
    </div>
    <DottedPC modelPath={project.pcModelPath}/>
  </section>
}

function Demo() {
  const frame = useRef(null)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!project.demoEnabled) return
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { rootMargin: '150px' })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const base = import.meta.env.BASE_URL
  return <section className="shell demo" aria-label="Terminal demonstration">
    <div className="terminal-window" ref={frame}>
      <div className="terminal-bar"><div className="window-dots" aria-hidden="true"><i/><i/><i/></div><span>sunny — terminal</span><span className="terminal-bar-right">~/files</span></div>
      <div className="video-space">
        {project.demoEnabled && visible && !failed && <video autoPlay={!reducedMotion} muted loop={!reducedMotion} playsInline controls preload="none" poster={`${base}demo-poster.jpg`} onError={() => setFailed(true)} aria-label="Sunny installation and file transfer demonstration"><source src={`${base}demo.mp4`} type="video/mp4"/></video>}
      </div>
      <div className="terminal-footer"><span><span className="tiny-dot"/> {project.demoEnabled ? 'TERMINAL DEMO' : 'DEMO SPACE'}</span><span>LOCAL NETWORK</span></div>
    </div>
  </section>
}

const steps = [
  ['Launch Sunny', 'Install once. Run Sunny from any directory.', ['$ sunny']],
  ['Pick your files', 'Select files or folders, then start sharing.', ['Space', 's']],
  ['Scan the QR', 'Open the link with your phone’s camera.', ['Scan → Open']],
  ['Transfer complete', 'Files arrive. Or switch to receive mode.', ['r · receive']],
]
const features = [
  ['terminal', 'A real terminal UI', 'Browse, search and preview files in a full-screen terminal interface.'],
  ['swap', 'Both directions', 'Send to your phone or pull photos and documents back to your laptop.'],
  ['folder', 'Files. Folders. Plural.', 'Multi-select across directories. Folders and batches stream as a ZIP.'],
  ['qr', 'Scan and go', 'A QR code opens the transfer in your phone’s browser. No app required.'],
  ['history', 'A memory for transfers', 'Review device details, IP, speed and past transfers.'],
  ['wifi', 'Local by design', 'Files travel directly over your local Wi-Fi. Nothing goes through the internet.'],
  ['lock', 'One-time links', 'Random tokens and automatic timeouts keep transfer windows short.'],
  ['box', 'One small binary', 'Written in Go. No background services or runtime dependencies.'],
]
const keys = [['↑ / ↓ or j / k', 'Move through files'], ['Enter / Backspace', 'Open folder / go back'], ['Space', 'Toggle selection'], ['s', 'Send files'], ['r', 'Receive files'], ['Tab / h', 'Transfer history'], ['/', 'Filter files'], ['q', 'Quit']]

function Sections() {
  return <>
    <section id="how-it-works" className="shell section reveal">
      <div className="section-heading"><h2>Four steps.<br/>Zero friction.</h2><p>On the same Wi-Fi? You're ready to go.</p></div>
      <ol className="steps">{steps.map(([title, description, hints], i) => <li key={title} className="step"><span className="step-number">{String(i + 1).padStart(2, '0')}<span>.</span></span><h3>{title}</h3><p>{description}</p><div className="key-hints">{hints.map(hint => <code key={hint}>{hint}</code>)}</div></li>)}</ol>
    </section>
    <section id="features" className="shell section reveal">
      <div className="section-heading"><h2>Everything you need.</h2><p>A focused tool for moving files.</p></div>
      <div className="feature-grid">{features.map(([icon, title, description]) => <article className="feature" key={title}><Icon name={icon} size={26}/><h3>{title}</h3><p>{description}</p></article>)}</div>
    </section>
    <section className="shell section details reveal" id="details">
      <div className="section-heading"><h2>Under the hood.</h2><p>Simple pieces. A direct connection.</p></div>
      <div className="details-grid">
        <div className="architecture"><p>Sunny spins up a temporary HTTP server on your local network, generates a random token and encodes the link in a QR code.</p><div className="network-diagram" aria-label="Laptop and phone connected over local Wi-Fi"><span><Icon name="terminal" size={25}/> LAPTOP</span><span className="network-line"><span>LAN</span>←────→</span><span><span className="phone-icon" aria-hidden="true"/> PHONE</span></div><p>Files stream between devices. The server shuts down when a send finishes or the session expires.</p><p>Built in <strong>Go</strong> with <strong>Bubble Tea</strong>.</p></div>
        <div className="key-table"><table><caption>KEYBINDINGS</caption><thead><tr><th scope="col">Key</th><th scope="col">Action</th></tr></thead><tbody>{keys.map(([key, action]) => <tr key={key}><td><kbd>{key}</kbd></td><td>{action}</td></tr>)}</tbody></table></div>
      </div>
    </section>
    <section id="install" className="shell section install reveal">
      <div className="section-heading"><h2>Ready when you are<span className="cursor small" aria-hidden="true"/>.</h2><p>One command to get Sunny on your machine.</p></div>
      <div className="install-layout"><div><h3>Quick install</h3><CommandBox command={project.install} label="quick install"/><p className="platform">Linux / macOS · Requires Go 1.24+ and curl to install.</p></div><div><h3>Build from source</h3><CommandBox command={project.build} label="build from source" multiline/><p className="platform">Requires Go 1.24 or later.</p></div></div>
      <div className="coming-soon"><span>COMING SOON</span><span>Arch (AUR) <span className="divider">/</span> npm</span></div>
    </section>
  </>
}

function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: .08 })
    document.querySelectorAll('.reveal').forEach(section => {
      if (section.getBoundingClientRect().top > window.innerHeight) section.classList.add('will-reveal')
      observer.observe(section)
    })
    return () => observer.disconnect()
  }, [])
  return <><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main"><Hero/><Demo/><Sections/></main><footer className="footer"><div className="shell footer-inner"><a className="wordmark" href="#top"><span className="mark" aria-hidden="true">&gt;_</span> sunny.</a><span>Built by {project.author}</span><div className="footer-links"><span>{project.license}</span><GithubLink>GitHub</GithubLink></div></div></footer></>
}

createRoot(document.getElementById('root')).render(<App/>)
