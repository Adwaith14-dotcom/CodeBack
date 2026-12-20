import { useEffect, useState } from 'react'
import CodeEditor from './CodeEditor.jsx'

function DailyChallenge({ token }) {
  const [daily, setDaily] = useState(null)
  const [message, setMessage] = useState('Loading...')
  const [solving, setSolving] = useState(false)

  async function loadDaily() {
    try {
      const response = await fetch('/api/daily', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setDaily(await response.json())
        setMessage('')
      } else if (response.status === 404) {
        setMessage('No questions yet. Ask your teacher to add some.')
      } else {
        setMessage('Could not load today\'s question. Log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }
  }

  useEffect(() => {
    loadDaily()
  }, [token])

  if (solving && daily) {
    return (
      <CodeEditor
        question={daily.question}
        token={token}
        onBack={() => {
          setSolving(false)
          loadDaily()
        }}
      />
    )
  }

  return (
    <div>
      <h3>Daily challenge</h3>
      <p>{message}</p>

      {daily && (
        <div>
          <p>
            <strong>Streak: {daily.streak} {daily.streak === 1 ? 'day' : 'days'}</strong>
            {daily.practised_today
              ? ' - you have practised today.'
              : ' - pass any question today to keep it going.'}
          </p>

          <h4>{daily.question.title}</h4>
          <p>{daily.question.description}</p>

          <button onClick={() => setSolving(true)}>Solve today's question</button>
        </div>
      )}
    </div>
  )
}

export default DailyChallenge