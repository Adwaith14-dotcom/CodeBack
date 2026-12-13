import { useState } from 'react'

function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const url = isRegister ? '/api/register' : '/api/login'
    const body = isRegister ? { name, email, password } : { email, password }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await response.json()

      if (!response.ok) {
        setMessage(typeof data.detail === 'string' ? data.detail : 'Please check your details')
      } else if (isRegister) {
        setIsRegister(false)
        setMessage('Account created. Now log in.')
      } else {
        onLogin(data.access_token)
      }
    } catch {
      setMessage('Could not reach the server')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isRegister ? 'Register' : 'Log in'}</h2>

      {isRegister && (
        <p>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        </p>
      )}

      <p>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </p>

      <p>
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </p>

      <button type="submit">{isRegister ? 'Register' : 'Log in'}</button>

      <p>{message}</p>

      <button type="button" onClick={() => { setIsRegister(!isRegister); setMessage('') }}>
        {isRegister ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  )
}

export default AuthForm