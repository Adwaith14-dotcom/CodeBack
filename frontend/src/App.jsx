import { useState } from 'react'
import AuthForm from './AuthForm.jsx'
import Dashboard from './Dashboard.jsx'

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
          <p>Welcome, {user.name}!</p>
          <button onClick={() => setUser(null)}>Log out</button>
          <Dashboard role={user.role} />
        </div>
      ) : (
        <AuthForm onLogin={handleLogin} />
      )}
    </div>
  )
}

export default App