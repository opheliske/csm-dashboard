import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import ClientDetail from './pages/ClientDetail'
import CatalogueAteliers from './pages/CatalogueAteliers'
import CatalogueKits from './pages/CatalogueKits'
import Achievements from './pages/Achievements'
import Preview from './pages/Preview'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/"                       element={<Dashboard />} />
          <Route path="/preview"                element={<Preview />} />
          <Route path="/clients"                element={<Clients />} />
          <Route path="/client/:id"             element={<ClientDetail />} />
          <Route path="/catalogue/ateliers"     element={<CatalogueAteliers />} />
          <Route path="/catalogue/kits"         element={<CatalogueKits />} />
          <Route path="/achievements"           element={<Achievements />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
