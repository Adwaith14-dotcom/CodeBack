import { useEffect, useState } from 'react'
import CodeEditor from './CodeEditor.jsx'

function QuestionList({ token }) {
  const [questions, setQuestions] = useState([])
  const [message, setMessage] = useState('Loading...')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    async function loadQuestions() {
      try {
        const response = await fetch('/api/questions', {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setQuestions(data)
          setMessage(data.length === 0 ? 'No questions yet' : '')
        } else {
          setMessage('Could not load questions. Log in again.')
        }
      } catch {
        setMessage('Could not reach the server')
      }
    }

    loadQuestions()
  }, [token])

  if (selected) {
        return <CodeEditor question={selected} token={token} onBack={() => setSelected(null)} />
  }

  return (
    <div>
      <h3>Questions</h3>
      <p>{message}</p>

      {questions.map((question) => (
        <div key={question.id}>
          <h4>{question.title}</h4>
          <p>{question.description}</p>
          <button onClick={() => setSelected(question)}>Solve</button>
        </div>
      ))}
    </div>
  )
}

export default QuestionList