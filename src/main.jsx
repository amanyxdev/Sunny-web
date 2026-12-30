import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'
import { project } from './project'
import DottedPC from './DottedPC'
import { Icon } from './components/Icons'
import { CommandBox } from './components/CommandBox'
import DemoWindow from './components/DemoWindow'
import './styles.css'

const ease = [0.22, 1, 0.36, 1]

const steps = [
  ['01', 'Install', 'One command. No Go or sudo needed.', 'curl'],
  ['02', 'Pick files', 'Run sunny, browse, and hit Space to select.', 'sunny'],
  ['03', 'Scan QR', 'Open the link on your phone camera. No app.', 's / r'],
  ['04', 'Done', 'Streams directly over local Wi-Fi.', 'LAN'],
]

function Header() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 35, restDelta: 0.001 })

  return (
    <header className="header">
      <motion.div className="scroll-bar" style={{ scaleX }} aria-hidden="true" />
      <div className="shell nav">
        <a className="brand" href="#top" aria-label="Sunny home">
          <span className="brand-mark" aria-hidden="true">&gt;_</span>
          <span className="brand-name">sunny</span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#demo">Demo</a>
          <a href="#how">How it works</a>
          <a href="#install">Install</a>
          <a className="nav-gh" href={project.github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" size={14} />
            <span>GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="shell hero">
      <div className="hero-copy">
        <motion.div
          className="kicker"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease }}
        >
          <span className="dot" aria-hidden="true" />
          <span>OPEN SOURCE</span>
          <span className="dim">/</span>
          <a href={project.latestRelease} target="_blank" rel="noopener noreferrer">
            {project.version} ↗
          </a>
        </motion.div>

        <h1>
          <motion.span
            className="line"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease }}
          >
            Files to phone.
          </motion.span>
          <motion.span
            className="line dim"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease }}
          >
            Straight from
          </motion.span>
          <motion.span
            className="line"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.19, ease }}
          >
            the terminal<span className="cursor" aria-hidden="true" />.
          </motion.span>
        </h1>

        <motion.p
          className="lead"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.26, ease }}
        >
          Send and receive files over local Wi-Fi. Pick, scan, done. No cloud, no phone app.
        </motion.p>

        <motion.div
          className="hero-install"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.34, ease }}
        >
          <CommandBox command={project.install} label="install" />
          <p className="hint">{project.platforms}</p>
        </motion.div>

        <motion.div
          className="actions"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.42, ease }}
        >
          <a className="btn primary" href={project.github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" size={14} />
            <span>GitHub</span>
            <Icon name="diagonal" size={12} />
          </a>
          <a className="btn ghost" href="#demo">
            <Icon name="play" size={11} />
            <span>Watch demo</span>
          </a>
        </motion.div>
      </div>

      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.15, ease }}
      >
        <DottedPC modelPath={project.pcModelPath} />
      </motion.div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how" className="shell section">
      <motion.div
        className="section-head"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease }}
      >
        <h2>How it works</h2>
        <p>Both devices on the same Wi-Fi. That’s it.</p>
      </motion.div>

      <ol className="steps">
        {steps.map(([num, title, desc, badge], i) => (
          <motion.li
            key={num}
            className="step"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: i * 0.06, ease }}
          >
            <div className="step-top">
              <span className="step-num">{num}</span>
              <code>{badge}</code>
            </div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

function Install() {
  return (
    <section id="install" className="shell section install">
      <motion.div
        className="section-head"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease }}
      >
        <h2>
          Install<span className="cursor small" aria-hidden="true" />
        </h2>
        <p>Linux &amp; macOS · AMD64 &amp; ARM64</p>
      </motion.div>

      <motion.div
        className="install-grid"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease }}
      >
        <div className="install-item">
          <span className="label">QUICK INSTALL</span>
          <CommandBox command={project.install} label="quick install" />
        </div>
        <div className="install-item">
          <span className="label">BUILD FROM SOURCE</span>
          <CommandBox command={project.build} label="build from source" multiline />
        </div>
      </motion.div>

      <div className="quiet-links">
        <a href={project.latestRelease} target="_blank" rel="noopener noreferrer">
          Release {project.version} ↗
        </a>
        <a href={`${project.github}#readme`} target="_blank" rel="noopener noreferrer">
          Docs &amp; shortcuts ↗
        </a>
        <a href={project.github} target="_blank" rel="noopener noreferrer">
          Source on GitHub ↗
        </a>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">&gt;_</span>
          <span className="brand-name">sunny.</span>
        </a>
        <span className="footer-mid">
          Built by{' '}
          <a href={project.authorUrl} target="_blank" rel="noopener noreferrer">
            {project.author}
          </a>{' '}
          in Go
        </span>
        <a className="footer-gh" href={project.github} target="_blank" rel="noopener noreferrer">
          GitHub ↗
        </a>
      </div>
    </footer>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="page">
        <Header />
        <main>
          <Hero />
          <DemoWindow />
          <HowItWorks />
          <Install />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')).render(<App />)
