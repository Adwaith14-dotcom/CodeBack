import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'

function DebugChallenge({ challenge, token, onDone }) {
  const [code, setCode] = useState(challenge.broken_code)
  const [secondsLeft, setSecondsLeft] = useState(challenge.time_limit_seconds)
  const [status, setStatus] = useState('open')
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)
  const [probeInput, setProbeInput] = useState('')
  const [probeMessage, setProbeMessage] = useState('')
  const [probeResult, setProbeResult] = useState(null)
  const [probing, setProbing] = useState(false)

  useEffect(() => {
    if (status !== 'open') return

    const startedAt = Date.now()
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      setSecondsLeft(Math.max(challenge.time_limit_seconds - elapsed, 0))
    }, 500)

    return () => clearInterval(timer)
  }, [status, challenge])

  const timeUp = secondsLeft === 0 && status === 'open'
  const locked = status !== 'open' || timeUp

  async function handleSubmit() {
    setRunning(true)
    setMessage('Checking your fix...')

    try {
      const response = await fetch(`/api/challenges/${challenge.id}/fix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      })

      if (response.ok) {
        const data = await response.json()

        if (data.status === 'solved') {
          setStatus('solved')
          setResults(data.results)
          setMessage(`Solved in about ${data.seconds_used} seconds!`)
        } else if (data.status === 'failed') {
          setStatus('failed')
          setMessage('Time is up. The challenge is over.')
        } else {
          setResults(data.results ?? [])
          setMessage('Not fixed yet. Some tests still fail.')
        }
      } else {
        setMessage('Could not check your fix. Log in again, or the challenge may be over.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setRunning(false)
  }

  async function handleProbe() {
    setProbing(true)
    setProbeMessage('Checking your input...')
    setProbeResult(null)

    try {
      const response = await fetch(`/api/challenges/${challenge.id}/probe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ input_data: probeInput }),
      })

      if (response.ok) {
        const data = await response.json()
        setProbeResult(data)

        if (data.exposes_bug) {
          setProbeMessage('Yes! That input exposes the bug.')
        } else if (data.message) {
          setProbeMessage(data.message)
        } else {
          setProbeMessage('Not quite. The broken and fixed programs give the same answer for that input. Try another.')
        }
      } else {
        setProbeMessage('Could not check that input.')
      }
    } catch {
      setProbeMessage('Could not reach the server')
    }

    setProbing(false)
  }

  return (
    <div>
      <h3>Debug challenge</h3>
      <p>We changed one thing in your program. Find it and fix it.</p>

      <p>
        <strong>
          {status === 'open'
            ? timeUp
              ? 'Time is up!'
              : `Time left: ${secondsLeft} seconds`
            : status === 'solved'
              ? 'Challenge solved'
              : 'Challenge over'}
        </strong>
      </p>

      <Editor
        height="300px"
        language="python"
        theme="vs-dark"
        value={code}
        onChange={(value) => setCode(value ?? '')}
        options={{ readOnly: locked }}
      />

      <p>
        <button onClick={handleSubmit} disabled={running || locked}>
          {running ? 'Checking...' : 'Submit fix'}
        </button>
        <button onClick={onDone}>Back to questions</button>
      </p>

      <p>{message}</p>

      {results.map((item) => (
        <p key={item.test}>
          Test {item.test}: {item.passed ? 'Passed' : 'Failed'}
        </p>
      ))}

      {status === 'solved' && (
        <div>
          <h4>Find the failing input</h4>
          <p>Type an input that would have shown the bug in the broken program.</p>

          <textarea
            rows="3"
            placeholder="For example: 5 3"
            value={probeInput}
            onChange={(e) => setProbeInput(e.target.value)}
          />

          <p>
            <button onClick={handleProbe} disabled={probing}>
              {probing ? 'Checking...' : 'Check my input'}
            </button>
          </p>

          <p>{probeMessage}</p>

          {probeResult && probeResult.correct_output !== undefined && (
            <p>
              Fixed program printed: {probeResult.correct_output || '(nothing)'}
              <br />
              Broken program printed: {probeResult.buggy_output || '(nothing)'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default DebugChallenge