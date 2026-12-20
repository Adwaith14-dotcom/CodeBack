import { useEffect, useState } from 'react'

function Progress({ token }) {
  const [progress, setProgress] = useState(null)
  const [message, setMessage] = useState('Loading...')

  async function loadProgress() {
    setMessage('Loading...')

    try {
      const response = await fetch('/api/progress', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setProgress(await response.json())
        setMessage('')
      } else {
        setMessage('Could not load your progress. Log in again.')
      }
    } catch {
      setMessage('Could not reach the server')
    }
  }

  useEffect(() => {
    loadProgress()
  }, [token])

  return (
    <div>
      <h3>My progress</h3>
      <button onClick={loadProgress}>Refresh</button>
      <p>{message}</p>

      {progress && (
        <div>
          <p>Questions passed: {progress.questions_passed}</p>
          <p>Total submissions: {progress.submissions}</p>

          <h4>Debugging skills</h4>
          {progress.skills.length === 0 ? (
            <p>Finish a debug challenge to see your skills here.</p>
          ) : (
            <table border="1" cellPadding="6">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Fixed</th>
                  <th>Attempted</th>
                  <th>Level</th>
                </tr>
              </thead>
              <tbody>
                {progress.skills.map((item) => (
                  <tr key={item.skill}>
                    <td>{item.skill}</td>
                    <td>{item.fixed}</td>
                    <td>{item.attempted}</td>
                    <td>{item.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}

export default Progress