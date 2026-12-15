import { useState } from 'react'
import Editor from '@monaco-editor/react'

const starterCode = '# Write your solution here\n'

function CodeEditor({ question, onBack }) {
  const [code, setCode] = useState(starterCode)
  const [message, setMessage] = useState('')

  function handleSubmit() {
    setMessage('Running code will work after we build the code runner.')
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
        <button onClick={handleSubmit}>Submit</button>
      </p>
      <p>{message}</p>
    </div>
  )
}

export default CodeEditor