import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'

const starterCode = 'name = input()\nprint("Hello, " + name)\n'

function Playground({ token }) {
  const [code, setCode] = useState(starterCode)
  const [inputData, setInputData] = useState('CodeBack')
  const [output, setOutput] = useState('')
  const [errors, setErrors] = useState('')
  const [message, setMessage] = useState('')
  const [running, setRunning] = useState(false)
  const [programs, setPrograms] = useState([])
  const [title, setTitle] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  async function loadPrograms() {
    try {
      const response = await fetch('/api/programs', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setPrograms(await response.json())
      } else {
        setSaveMessage('Could not load your saved programs.')
      }
    } catch {
      setSaveMessage('Could not reach the server')
    }
  }

  useEffect(() => {
    loadPrograms()
  }, [token])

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
        body: JSON.stringify({ code, input_data: inputData }),
      })

      if (response.ok) {
        const data = await response.json()
        setOutput(data.stdout)
        setErrors(data.stderr)
        setMessage(data.status === 'timeout' ? 'Your program took too long and was stopped.' : '')
      } else {
        setMessage('Could not run your code. Check it is not empty, or log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }

    setRunning(false)
  }

  async function handleSave() {
    if (title.trim() === '') {
      setSaveMessage('Give your program a name first.')
      return
    }

    try {
      const response = await fetch('/api/programs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title.trim(), code }),
      })

      if (response.ok) {
        setTitle('')
        setSaveMessage('Saved.')
        loadPrograms()
      } else if (response.status === 409) {
        setSaveMessage('You have reached the limit of saved programs. Delete one first.')
      } else {
        setSaveMessage('Could not save your program.')
      }
    } catch {
      setSaveMessage('Could not reach the server')
    }
  }

  async function handleDelete(programId) {
    if (!window.confirm('Delete this program?')) return

    try {
      const response = await fetch(`/api/programs/${programId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        loadPrograms()
      } else {
        setSaveMessage('Could not delete that program.')
      }
    } catch {
      setSaveMessage('Could not reach the server')
    }
  }

  return (
    <div>
      <h3>Code playground</h3>
      <p>Write any Python program, give it input if it needs some, and run it.</p>

      <Editor
        height="300px"
        language="python"
        theme="vs-dark"
        value={code}
        onChange={(value) => setCode(value ?? '')}
      />

      <p>Input (what your program reads with input()):</p>
      <textarea
        rows="3"
        cols="40"
        value={inputData}
        onChange={(e) => setInputData(e.target.value)}
      />

      <p>
        <button onClick={handleRun} disabled={running}>
          {running ? 'Running...' : 'Run'}
        </button>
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

      <h4>Save this program</h4>
      <input
        placeholder="Program name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button onClick={handleSave}>Save</button>
      <p>{saveMessage}</p>

      <h4>My programs</h4>
      {programs.length === 0 ? (
        <p>Nothing saved yet.</p>
      ) : (
        <ul>
          {programs.map((program) => (
            <li key={program.id}>
              {program.title}{' '}
              <button onClick={() => setCode(program.code)}>Open</button>{' '}
              <button onClick={() => handleDelete(program.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Playground