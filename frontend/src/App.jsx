import { useState } from 'react'
import AuthForm from './AuthForm.jsx'
import Dashboard from './Dashboard.jsx'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')

  async function handleLogin(newToken) {
    const response = await fetch('/api/me', {
      headers: { Authorization: `Bearer ${newToken}` },
    })
    if (response.ok) {
      setToken(newToken)
      setUser(await response.json())
    }
  }

  function handleLogout() {
    setUser(null)
    setToken('')
  }

  return (
    <div>
      <h1>CodeBack</h1>

      {user ? (
        <div>
          <p>Welcome, {user.name}!</p>
          <button onClick={handleLogout}>Log out</button>
          <Dashboard role={user.role} token={token} />
        </div>
      ) : (
        <AuthForm onLogin={handleLogin} />
      )}
    </div>
  )
}

export default App