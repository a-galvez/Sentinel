import type { ReactElement } from 'react'
import { AuthProvider } from './features/auth/AuthContext'
import { Layout } from './app/Layout'
import { Router } from './app/router/Router'
import { routes } from './app/routes'

function App(): ReactElement {
  return (
    <AuthProvider>
      <Layout>
        <Router routes={routes} />
      </Layout>
    </AuthProvider>
  )
}

export default App
