import { useState } from 'react'
import Playground from './Playground.jsx'
import QuestionForm from './QuestionForm.jsx'
import QuestionList from './QuestionList.jsx'
import ResultsTable from './ResultsTable.jsx'

function StudentDashboard({ token }) {
  const [tab, setTab] = useState('questions')

  return (
    <div>
      <h2>Student Dashboard</h2>

      <p>
        <button onClick={() => setTab('questions')} disabled={tab === 'questions'}>
          Questions
        </button>
        <button onClick={() => setTab('playground')} disabled={tab === 'playground'}>
          Playground
        </button>
      </p>

      {tab === 'questions' ? <QuestionList token={token} /> : <Playground token={token} />}
    </div>
  )
}

function TeacherDashboard({ token }) {
  return (
    <div>
      <h2>Teacher Dashboard</h2>
      <ResultsTable token={token} />
      <QuestionForm token={token} />
    </div>
  )
}

function AdminDashboard() {
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <p>Managing users will appear here.</p>
    </div>
  )
}

function Dashboard({ role, token }) {
  if (role === 'admin') return <AdminDashboard />
  if (role === 'teacher') return <TeacherDashboard token={token} />
  return <StudentDashboard token={token} />
}

export default Dashboard