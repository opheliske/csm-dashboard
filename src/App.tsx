import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { PortalLayout } from './components/portal/PortalLayout'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import ClientDetail from './pages/ClientDetail'
import WorkshopsCatalogPage from './features/workshops/pages/WorkshopsCatalogPage'
import WorkshopDetailPage from './features/workshops/pages/WorkshopDetailPage'
import KitsCsmLayout from './features/comm-kits/routes/KitsCsmLayout'
import KitsPortalLayout from './features/comm-kits/routes/KitsPortalLayout'
import KitsHomePage from './features/comm-kits/pages/KitsHomePage'
import KitsSectionPage from './features/comm-kits/pages/KitsSectionPage'
import KitDetailPage from './features/comm-kits/pages/KitDetailPage'
import AnnualPlanningPage from './features/comm-kits/pages/AnnualPlanningPage'
import ThemeDetailPage from './features/comm-kits/pages/ThemeDetailPage'
import Preview from './pages/Preview'
import Demandes from './pages/Demandes'
import Settings from './pages/Settings'
import Tasks from './pages/Tasks'
import ClientPlanningPage from './features/planning/ClientPlanningPage'
import PortalHome from './pages/portal/PortalHome'
import PortalPlan from './pages/portal/PortalPlan'
import PortalHistory from './pages/portal/PortalHistory'
import ClientWorkshopsPage from './features/workshops/client/pages/ClientWorkshopsPage'
import ClientWorkshopDetailPage from './features/workshops/client/pages/ClientWorkshopDetailPage'
import PortalFAQ from './pages/portal/PortalFAQ'
import PortalPlanning from './pages/portal/PortalPlanning'
import PortalUrgence from './pages/portal/PortalUrgence'
import PortalMessages from './pages/portal/PortalMessages'

const SECTION_INTROS = {
  lancement: "Vous démarrez avec Teale ? Ces kits vous accompagnent pour réussir le lancement auprès de vos équipes : annoncez le programme, créez l'envie, expliquez le fonctionnement.",
  actualites: "Restez en phase avec les nouveautés Teale et partagez-les simplement avec vos équipes : nouvelles fonctionnalités, ressources, événements.",
  atelier: "Communiquez efficacement autour des ateliers et conférences que vous organisez avec Teale : annonces, rappels, replays et feedback post-atelier.",
}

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
          <Route path="/catalogue/ateliers"        element={<WorkshopsCatalogPage />} />
          <Route path="/catalogue/ateliers/:slug"  element={<WorkshopDetailPage />} />

          {/* Bibliothèque kits — nouvelle structure */}
          <Route path="/kits" element={<KitsCsmLayout />}>
            <Route index                              element={<KitsHomePage />} />
            <Route path="lancement"                   element={<KitsSectionPage section="lancement"  intro={SECTION_INTROS.lancement} />} />
            <Route path="actualites"                  element={<KitsSectionPage section="actualites" intro={SECTION_INTROS.actualites} />} />
            <Route path="atelier"                     element={<KitsSectionPage section="atelier"    intro={SECTION_INTROS.atelier} />} />
            <Route path="animation-annuelle"          element={<AnnualPlanningPage />} />
            <Route path="animation-annuelle/:themeSlug" element={<ThemeDetailPage />} />
            <Route path=":slug"                       element={<KitDetailPage />} />
          </Route>

          {/* Compat : /catalogue/kits → /kits */}
          <Route path="/catalogue/kits" element={<Navigate to="/kits" replace />} />

          <Route path="/taches"                 element={<Tasks />} />
          <Route path="/demandes"               element={<Demandes />} />
          <Route path="/parametres"             element={<Settings />} />
        </Route>

        {/* Espace client (portail) */}
        <Route path="/portail/:clientId" element={<PortalLayout />}>
          <Route index               element={<PortalHome />} />
          <Route path="plan"         element={<PortalPlan />} />
          <Route path="historique"   element={<PortalHistory />} />
          <Route path="ateliers"               element={<ClientWorkshopsPage />} />
          <Route path="ateliers/:atelierId"    element={<ClientWorkshopDetailPage />} />
          <Route path="planning"     element={<PortalPlanning />} />
          <Route path="faq"          element={<PortalFAQ />} />
          <Route path="urgence"      element={<PortalUrgence />} />
          <Route path="messages"     element={<PortalMessages />} />

          {/* Bibliothèque kits — synchronisée avec CSM */}
          <Route path="kits" element={<KitsPortalLayout />}>
            <Route index                              element={<KitsHomePage />} />
            <Route path="lancement"                   element={<KitsSectionPage section="lancement"  intro={SECTION_INTROS.lancement} />} />
            <Route path="actualites"                  element={<KitsSectionPage section="actualites" intro={SECTION_INTROS.actualites} />} />
            <Route path="atelier"                     element={<KitsSectionPage section="atelier"    intro={SECTION_INTROS.atelier} />} />
            <Route path="animation-annuelle"          element={<AnnualPlanningPage />} />
            <Route path="animation-annuelle/:themeSlug" element={<ThemeDetailPage />} />
            <Route path=":slug"                       element={<KitDetailPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
