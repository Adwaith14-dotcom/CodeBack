import { useState } from 'react'
import Editor from '@monaco-editor/react'
import lessons from './lessonsData.js'

function Lessons({ token }) {
  const [selected, setSelected] = useState(null)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [errors, setErrors] = useState('')
  const [message, setMessage] = useState('')
  const [running, setRunning] = useState(false)

  function openLesson(lesson) {
    setSelected(lesson)
    setCode(lesson.code)
    setOutput('')
    setErrors('')
    setMessage('')
  }

  async function handleRun() {
    setRunning(true)
    setMessage('Running...')
    setOutput('')
    setErrors('')

    try {
      const response = await fetch('/api/playground/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code, input_data: '' }),
      })

      if (response.ok) {
        const data = await response.json()
        setOutput(data.stdout)
        setErrors(data.stderr)
        setMessage(data.status === 'timeout' ? 'Your program took too long and was stopped.' : '')
      } else if (response.status === 429) {
        setMessage('You are running code too quickly. Wait a moment and try again.')
      } else {
        setMessage('Could not run your code. Log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setRunning(false)
  }

  if (!selected) {
    return (
      <div>
        <h3>Lessons</h3>
        <p>Pick a lesson. Each one has an example you can change and run.</p>

        <ol>
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              {lesson.title}{' '}
              <button onClick={() => openLesson(lesson)}>Open</button>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  return (
    <div>
      <button onClick={() => setSelected(null)}>Back to lessons</button>

      <h3>{selected.title}</h3>

      {selected.text.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}

      <Editor
        height="260px"
        language="python"
        theme="vs-dark"
        value={code}
        onChange={(value) => setCode(value ?? '')}
      />

      <p>
        <button onClick={handleRun} disabled={running}>
          {running ? 'Running...' : 'Run'}
        </button>{' '}
        <button onClick={() => setCode(selected.code)}>Reset example</button>
      </p>

      <p>{message}</p>

      <h4>Output</h4>
      <pre>{output || '(nothing yet)'}</pre>

      {errors && (
        <div>
          <h4>Errors</h4>
          <pre>{errors}</pre>
        </div>
      )}

      <h4>Try this</h4>
      <p>{selected.exercise}</p>
    </div>
  )
}

export default Lessons