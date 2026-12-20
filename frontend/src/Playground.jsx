import { useState } from 'react'
import Editor from '@monaco-editor/react'

const starterCode = 'name = input()\nprint("Hello, " + name)\n'

function Playground({ token }) {
  const [code, setCode] = useState(starterCode)
  const [inputData, setInputData] = useState('CodeBack')
  const [output, setOutput] = useState('')
  const [errors, setErrors] = useState('')
  const [message, setMessage] = useState('')
  const [running, setRunning] = useState(false)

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
    </div>
  )
}

export default Playground