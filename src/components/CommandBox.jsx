import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'

export function CommandBox({ command, label = 'shell', multiline = false, prompt = '$', compact = false }) {
  const [status, setStatus] = useState('')
  const timeout = useRef(null)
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
      setStatus('Selected')
      timeout.current = setTimeout(() => setStatus(''), 3500)
    }
  }

  const cls = [
    'cmd-box',
    multiline ? 'cmd-multiline' : '',
    compact ? 'cmd-compact' : '',
    status === 'Copied' ? 'cmd-copied' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cls}>
      <div className="cmd-content">
        {prompt && (
          <span className="cmd-prompt" aria-hidden="true">
            {prompt}
          </span>
        )}
        <code ref={code}>{command}</code>
      </div>
      <button
        type="button"
        className="cmd-copy"
        onClick={copy}
        aria-label={`Copy ${label} command`}
      >
        <Icon name={status === 'Copied' ? 'check' : 'copy'} size={13} />
        <span>{status || 'Copy'}</span>
      </button>
      <span className="sr-only" role="status">
        {status ? `${label} command ${status.toLowerCase()}` : ''}
      </span>
    </div>
  )
}
