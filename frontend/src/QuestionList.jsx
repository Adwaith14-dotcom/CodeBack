import { useEffect, useState } from 'react'

function QuestionList({ token }) {
  const [questions, setQuestions] = useState([])
  const [message, setMessage] = useState('Loading...')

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

  return (
    <div>
      <h3>Questions</h3>
      <p>{message}</p>

      {questions.map((question) => (
        <div key={question.id}>
          <h4>{question.title}</h4>
          <p>{question.description}</p>
        </div>
      ))}
    </div>
  )
}

export default QuestionList