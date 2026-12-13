function StudentDashboard() {
  return (
    <div>
      <h2>Student Dashboard</h2>
      <p>Coding questions and debug challenges will appear here.</p>
    </div>
  )
}

function TeacherDashboard() {
  return (
    <div>
      <h2>Teacher Dashboard</h2>
      <p>Creating questions and viewing results will appear here.</p>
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

function Dashboard({ role }) {
  if (role === 'admin') return <AdminDashboard />
  if (role === 'teacher') return <TeacherDashboard />
  return <StudentDashboard />
}

export default Dashboard