import { PatientsPage } from '../features/patients/PatientsPage'
import { GlobalStyle } from '../styles/GlobalStyle'
import { AppProviders } from './AppProviders'

const App = () => {
  return (
    <AppProviders>
      <GlobalStyle />
      <PatientsPage />
    </AppProviders>
  )
}

export default App
