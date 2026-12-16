import { useEffect, useState } from 'react'

function ResultsTable({ token }) {
  const [rows, setRows] = useState([])
  const [message, setMessage] = useState('Loading...')

  async function loadResults() {
    setMessage('Loading...')

    try {
      const response = await fetch('/api/teacher/results', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRows(data)
        setMessage(data.length === 0 ? 'No submissions yet' : '')
      } else {
        setMessage('Could not load results. Log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }
  }

  useEffect(() => {
    loadResults()
  }, [token])

  return (
    <div>
      <h3>Student results</h3>
      <button onClick={loadResults}>Refresh</button>
      <p>{message}</p>

      {rows.length > 0 && (
        <table border="1" cellPadding="6">
          <thead>
            <tr>
              <th>Student</th>
              <th>Question</th>
              <th>Attempts</th>
              <th>Passed</th>
              <th>Debug challenge</th>
              <th>Seconds</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.email}-${row.question}`}>
                <td>{row.student}</td>
                <td>{row.question}</td>
                <td>{row.attempts}</td>
                <td>{row.passed ? 'Yes' : 'No'}</td>
                <td>{row.challenge}</td>
                <td>{row.challenge_seconds ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default ResultsTable