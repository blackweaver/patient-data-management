import { useState } from 'react'
import './App.css'
import { PatientsPage } from '../features/patients/PatientsPage'

function App() {
  const [count, setCount] = useState(0)

  return (
    <PatientsPage />
  )
}

export default App
