import QuestionForm from './QuestionForm.jsx'

function StudentDashboard() {
  return (
    <div>
      <h2>Student Dashboard</h2>
      <p>Coding questions and debug challenges will appear here.</p>
    </div>
  )
}

function TeacherDashboard({ token }) {
  return (
    <div>
      <h2>Teacher Dashboard</h2>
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
  return <StudentDashboard />
}

export default Dashboard