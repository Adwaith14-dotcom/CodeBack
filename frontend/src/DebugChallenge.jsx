import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'

function DebugChallenge({ challenge, token, onDone }) {
  const [code, setCode] = useState(challenge.broken_code)
  const [secondsLeft, setSecondsLeft] = useState(challenge.time_limit_seconds)
  const [status, setStatus] = useState('open')
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)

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
    </div>
  )
}

export default DebugChallenge