import { useState } from 'react'
import AuthForm from './AuthForm.jsx'

function App() {
  const [user, setUser] = useState(null)

  async function handleLogin(token) {
    const response = await fetch('/api/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (response.ok) {
      setUser(await response.json())
    }
  }

  return (
    <div>
      <h1>CodeBack</h1>

      {user ? (
        <div>
          <p>Welcome, {user.name}! You are logged in as a {user.role}.</p>
          <button onClick={() => setUser(null)}>Log out</button>
        </div>
      ) : (
        <AuthForm onLogin={handleLogin} />
      )}
    </div>
  )
}

export default App