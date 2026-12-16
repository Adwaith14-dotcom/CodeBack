import { useState } from 'react'
import Editor from '@monaco-editor/react'
import DebugChallenge from './DebugChallenge.jsx'

const starterCode = '# Write your solution here\n'

function CodeEditor({ question, token, onBack }) {
  const [code, setCode] = useState(starterCode)
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)
  const [submissionId, setSubmissionId] = useState(null)
  const [passedAll, setPassedAll] = useState(false)
  const [challenge, setChallenge] = useState(null)
  const [starting, setStarting] = useState(false)

  async function handleSubmit() {
    setRunning(true)
    setMessage('Running your code...')
    setResults([])
    setPassedAll(false)

    try {
      const response = await fetch(`/api/questions/${question.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      })

      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
        setSubmissionId(data.submission_id)
        setPassedAll(data.passed_all)
        setMessage(data.passed_all ? 'All tests passed!' : 'Some tests failed.')
      } else {
        setMessage('Could not run your code. Check it is not empty, or log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setRunning(false)
  }

  async function startChallenge() {
    setStarting(true)
    setMessage('Planting a bug in a copy of your code...')

    try {
      const response = await fetch(`/api/submissions/${submissionId}/challenge`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setChallenge(await response.json())
      } else if (response.status === 422) {
        setMessage('We could not plant a reliable bug in this solution. Try writing it a different way.')
      } else if (response.status === 409) {
        setMessage('You already had a debug challenge for this question.')
      } else {
        setMessage('Could not start the challenge.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setStarting(false)
  }

  if (challenge) {
    return <DebugChallenge challenge={challenge} token={token} onDone={onBack} />
  }

  return (
    <div>
      <button onClick={onBack}>Back to questions</button>

      <h3>{question.title}</h3>
      <p>{question.description}</p>

      <Editor
        height="300px"
        language="python"
        theme="vs-dark"
        value={code}
        onChange={(value) => setCode(value ?? '')}
      />

      <p>
        <button onClick={handleSubmit} disabled={running}>
          {running ? 'Running...' : 'Submit'}
        </button>
      </p>

      <p>{message}</p>

      {results.map((item) => (
        <p key={item.test}>
          Test {item.test}: {item.passed ? 'Passed' : 'Failed'}
        </p>
      ))}

      {passedAll && (
        <p>
          <button onClick={startChallenge} disabled={starting}>
            {starting ? 'Starting...' : 'Start the debug challenge'}
          </button>
        </p>
      )}
    </div>
  )
}

export default CodeEditor