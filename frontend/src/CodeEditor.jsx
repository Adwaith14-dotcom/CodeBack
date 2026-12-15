import { useState } from 'react'
import Editor from '@monaco-editor/react'

const starterCode = '# Write your solution here\n'

function CodeEditor({ question, token, onBack }) {
  const [code, setCode] = useState(starterCode)
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)

  async function handleSubmit() {
    setRunning(true)
    setMessage('Running your code...')
    setResults([])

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
        setMessage(data.passed_all ? 'All tests passed!' : 'Some tests failed.')
      } else {
        setMessage('Could not run your code. Check it is not empty, or log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setRunning(false)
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
    </div>
  )
}

export default CodeEditor