import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { PortalLayout } from './components/portal/PortalLayout'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import ClientDetail from './pages/ClientDetail'
import CatalogueAteliers from './pages/CatalogueAteliers'
import CatalogueKits from './pages/CatalogueKits'
import Preview from './pages/Preview'
import Demandes from './pages/Demandes'
import Settings from './pages/Settings'
import Tasks from './pages/Tasks'
import ClientPlanningPage from './features/planning/ClientPlanningPage'
import PortalHome from './pages/portal/PortalHome'
import PortalPlan from './pages/portal/PortalPlan'
import PortalHistory from './pages/portal/PortalHistory'
import PortalAteliers from './pages/portal/PortalAteliers'
import PortalKits from './pages/portal/PortalKits'
import PortalFAQ from './pages/portal/PortalFAQ'
import PortalPlanning from './pages/portal/PortalPlanning'
import PortalUrgence from './pages/portal/PortalUrgence'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Espace CSM */}
        <Route element={<Layout />}>
          <Route path="/"                       element={<Dashboard />} />
          <Route path="/preview"                element={<Preview />} />
          <Route path="/clients"                element={<Clients />} />
          <Route path="/client/:id"             element={<ClientDetail />} />
          <Route path="/clients/:clientId/planning" element={<ClientPlanningPage />} />
          <Route path="/catalogue/ateliers"     element={<CatalogueAteliers />} />
          <Route path="/catalogue/kits"         element={<CatalogueKits />} />
          <Route path="/taches"                 element={<Tasks />} />
          <Route path="/demandes"               element={<Demandes />} />
          <Route path="/parametres"             element={<Settings />} />
        </Route>

        {/* Espace client (portail) */}
        <Route path="/portail/:clientId" element={<PortalLayout />}>
          <Route index               element={<PortalHome />} />
          <Route path="plan"         element={<PortalPlan />} />
          <Route path="historique"   element={<PortalHistory />} />
          <Route path="ateliers"     element={<PortalAteliers />} />
          <Route path="kits"         element={<PortalKits />} />
          <Route path="planning"     element={<PortalPlanning />} />
          <Route path="faq"          element={<PortalFAQ />} />
          <Route path="urgence"      element={<PortalUrgence />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
