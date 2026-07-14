import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Services from "./pages/Services";
import PropertyTax from "./pages/PropertyTax";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Legal from "./pages/Legal";
import Terms from "./pages/Terms";
import GDPR from "./pages/GDPR";
import API from "./pages/API";
import TEOM from "./pages/TEOM";
import ExonerationRenovation from "./pages/ExonerationRenovation";
import AdminRoute from "./components/auth/AdminRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import GuideContesterTaxeFonciere from "./pages/guides/GuideContesterTaxeFonciere";
import GuideValeurLocativeCadastrale from "./pages/guides/GuideValeurLocativeCadastrale";
import GuideCalculTaxeFonciere from "./pages/guides/GuideCalculTaxeFonciere";
import GuideExonerationTaxeFonciere from "./pages/guides/GuideExonerationTaxeFonciere";
import GuideTaxeFonciereTropElevee from "./pages/guides/GuideTaxeFonciereTropElevee";
import GuideTaxeFonciere2026 from "./pages/guides/GuideTaxeFonciere2026";
import GuideCommentLireAvisTaxeFonciere from "./pages/guides/GuideCommentLireAvisTaxeFonciere";
import GuideSurfacePonderee from "./pages/guides/GuideSurfacePonderee";
import GuideDelaisContestationTaxeFonciere from "./pages/guides/GuideDelaisContestationTaxeFonciere";
import GuideTeomContestation from "./pages/guides/GuideTeomContestation";
import GuideTaxeFonciereProprietesBaties from "./pages/guides/GuideTaxeFonciereProprietesBaties";
import GuideResultatsContestation from "./pages/guides/GuideResultatsContestation";
import GuideExonerationRenovationEnergetique from "./pages/guides/GuideExonerationRenovationEnergetique";
import GuideDegrevementTaxeFonciere from "./pages/guides/GuideDegrevementTaxeFonciere";
import GuideRevalorisationTaxeFonciere from "./pages/guides/GuideRevalorisationTaxeFonciere";
import GuideDatesLimitesTaxeFonciere from "./pages/guides/GuideDatesLimitesTaxeFonciere";
import GuideTaxeFonciereSeniorsExoneration from "./pages/guides/GuideTaxeFonciereSeniorsExoneration";
import GuideTaxeFonciereLocataire from "./pages/guides/GuideTaxeFonciereLocataire";
import THResidenceSecondaire from "./pages/THResidenceSecondaire";
import TaxeLogementVacant from "./pages/TaxeLogementVacant";
import Contact from "./pages/Contact";
import NotreHistoire from "./pages/NotreHistoire";
import Tarifs from "./pages/Tarifs";
import FAQPage from "./pages/FAQPage";
import Statistiques from "./pages/Statistiques";
import DepartementPage from "./pages/departements/DepartementPage";
import Guides from "./pages/Guides";

// Routes privées / applicatives : jamais prerendues (exclues de scripts/seoRoutes.ts),
// donc chargées à la demande. Les pages SEO ci-dessus restent en import statique :
// le prerenderer (renderToString) rendrait sinon le fallback <Suspense> à la place
// du contenu — ce qui détruirait le HTML servi aux crawlers no-JS.
const Auth = lazy(() => import("./pages/Auth"));
const AnalysisResults = lazy(() => import("./pages/AnalysisResults"));
const TaxComparison = lazy(() => import("./pages/TaxComparison"));
const LocalTaxComparison = lazy(() => import("./pages/LocalTaxComparison"));
const SyncAndContest = lazy(() => import("./pages/SyncAndContest"));
const Contestation = lazy(() => import("./pages/Contestation"));
const Suivi = lazy(() => import("./pages/Suivi"));
const MesReclamations = lazy(() => import("./pages/MesReclamations"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const QuittanceLoyer = lazy(() => import("./pages/QuittanceLoyer"));
const AdminReclamationsV2 = lazy(() => import("./pages/AdminReclamationsV2"));
const AdminContact = lazy(() => import("./pages/AdminContact"));
const AdminReporting = lazy(() => import("./pages/AdminReporting"));
const AdminProspects = lazy(() => import("./pages/AdminProspects"));
const AdminIndexation = lazy(() => import("./pages/AdminIndexation"));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-label="Chargement" />
  </div>
);

export const AppRoutes = () => (
  <Suspense fallback={<RouteFallback />}>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/services" element={<Services />} />
      <Route path="/taxe-fonciere" element={<PropertyTax />} />
      <Route path="/comparison/:dossierId" element={<TaxComparison />} />
      <Route path="/comparison/local/:localId" element={<LocalTaxComparison />} />
      <Route path="/sync-and-contest/:localId" element={<SyncAndContest />} />
      <Route path="/analysis/:analysisId" element={<AnalysisResults />} />
      <Route path="/auth" element={<Auth />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/contestation/:dossierId" element={<Contestation />} />
        <Route path="/suivi/:dossierId" element={<Suivi />} />
        <Route path="/mes-reclamations" element={<MesReclamations />} />
      </Route>
      <Route path="/confidentialite" element={<Privacy />} />
      <Route path="/legal" element={<Legal />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/gdpr" element={<GDPR />} />
      <Route path="/api" element={<API />} />
      <Route path="/teom" element={<TEOM />} />
      <Route path="/exoneration-renovation" element={<ExonerationRenovation />} />
      <Route path="/taxe-habitation-secondaire" element={<THResidenceSecondaire />} />
      <Route path="/taxe-logement-vacant" element={<TaxeLogementVacant />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/notre-histoire" element={<NotreHistoire />} />
      <Route path="/tarifs" element={<Tarifs />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/statistiques" element={<Statistiques />} />
      <Route path="/guides" element={<Guides />} />
      <Route path="/guide/contester-taxe-fonciere" element={<GuideContesterTaxeFonciere />} />
      <Route path="/guide/valeur-locative-cadastrale" element={<GuideValeurLocativeCadastrale />} />
      <Route path="/guide/calcul-taxe-fonciere" element={<GuideCalculTaxeFonciere />} />
      <Route path="/guide/exoneration-taxe-fonciere" element={<GuideExonerationTaxeFonciere />} />
      <Route path="/guide/taxe-fonciere-trop-elevee" element={<GuideTaxeFonciereTropElevee />} />
      <Route path="/guide/taxe-fonciere-2026" element={<GuideTaxeFonciere2026 />} />
      <Route path="/guide/comment-lire-avis-taxe-fonciere" element={<GuideCommentLireAvisTaxeFonciere />} />
      <Route path="/guide/surface-ponderee" element={<GuideSurfacePonderee />} />
      <Route path="/guide/delais-contestation-taxe-fonciere" element={<GuideDelaisContestationTaxeFonciere />} />
      <Route path="/guide/teom-contestation" element={<GuideTeomContestation />} />
      <Route path="/guide/taxe-fonciere-proprietes-baties" element={<GuideTaxeFonciereProprietesBaties />} />
      <Route path="/guide/resultats-contestation" element={<GuideResultatsContestation />} />
      <Route path="/guide/taxe-fonciere-seniors-exoneration" element={<GuideTaxeFonciereSeniorsExoneration />} />
      <Route path="/guide/taxe-fonciere-locataire" element={<GuideTaxeFonciereLocataire />} />
      <Route path="/guide/exoneration-renovation-energetique" element={<GuideExonerationRenovationEnergetique />} />
      <Route path="/guide/degrevement-taxe-fonciere" element={<GuideDegrevementTaxeFonciere />} />
      <Route path="/guide/revalorisation-taxe-fonciere" element={<GuideRevalorisationTaxeFonciere />} />
      <Route path="/guide/dates-limites-taxe-fonciere" element={<GuideDatesLimitesTaxeFonciere />} />
      <Route path="/taxe-fonciere/:dept" element={<DepartementPage />} />
      <Route path="/admin" element={<AdminRoute />}>
        <Route path="reclamations" element={<AdminReclamationsV2 />} />
        <Route path="reporting" element={<AdminReporting />} />
        <Route path="prospects" element={<AdminProspects />} />
        <Route path="contact" element={<AdminContact />} />
        <Route path="indexation" element={<AdminIndexation />} />
      </Route>
      <Route path="/quittance-loyer" element={<QuittanceLoyer />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);
