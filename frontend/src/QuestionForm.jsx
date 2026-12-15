import { useState } from 'react'

const emptyCase = { input_data: '', expected_output: '' }

function QuestionForm({ token }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [testCases, setTestCases] = useState([emptyCase])
  const [message, setMessage] = useState('')

  function updateCase(index, field, value) {
    setTestCases(testCases.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, test_cases: testCases }),
      })

      if (response.ok) {
        setTitle('')
        setDescription('')
        setTestCases([emptyCase])
        setMessage('Question saved')
      } else {
        setMessage('Could not save. Check the fields, or log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add a question</h3>

      <p>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </p>

      <p>
        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      </p>

      {testCases.map((item, index) => (
        <p key={index}>
          <textarea placeholder="Input" value={item.input_data} onChange={(e) => updateCase(index, 'input_data', e.target.value)} />
          <textarea placeholder="Expected output" value={item.expected_output} onChange={(e) => updateCase(index, 'expected_output', e.target.value)} required />
        </p>
      ))}

      <button type="button" onClick={() => setTestCases([...testCases, emptyCase])}>
        Add test case
      </button>
      <button type="submit">Save question</button>

      <p>{message}</p>
    </form>
  )
}

export default QuestionForm