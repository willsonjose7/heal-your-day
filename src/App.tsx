import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import AgendaPage from "./pages/AgendaPage";
import PatientsPage from "./pages/PatientsPage";
import BookingPage from "./pages/BookingPage";
import RemindersPage from "./pages/RemindersPage";
import HealthPlansPage from "./pages/HealthPlansPage";
import ReportsPage from "./pages/ReportsPage";
import MedicalRecordsPage from "./pages/MedicalRecordsPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import FinancialPage from "./pages/FinancialPage";
import DemoPage from "./pages/DemoPage";
import NotFound from "./pages/NotFound";
import ProfessionalsPage from "./pages/ProfessionalsPage";
import ProductivityReportPage from "./pages/ProductivityReportPage";
import PatientAuthPage from "./pages/PatientAuthPage";
import PatientPortalPage from "./pages/PatientPortalPage";
import AppointmentTypesPage from "./pages/AppointmentTypesPage";
import AppointmentHistoryPage from "./pages/AppointmentHistoryPage";
import SubscriptionPage from "./pages/SubscriptionPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/assinatura" element={<SubscriptionPage />} />
            <Route path="/portal/auth" element={<PatientAuthPage />} />
            <Route path="/portal" element={<PatientPortalPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard/agenda" element={<ProtectedRoute><AgendaPage /></ProtectedRoute>} />
            <Route path="/dashboard/pacientes" element={<ProtectedRoute><PatientsPage /></ProtectedRoute>} />
            <Route path="/dashboard/profissionais" element={<ProtectedRoute><ProfessionalsPage /></ProtectedRoute>} />
            <Route path="/dashboard/lembretes" element={<ProtectedRoute><RemindersPage /></ProtectedRoute>} />
            <Route path="/dashboard/convenios" element={<ProtectedRoute><HealthPlansPage /></ProtectedRoute>} />
            <Route path="/dashboard/relatorios" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
            <Route path="/dashboard/produtividade" element={<ProtectedRoute><ProductivityReportPage /></ProtectedRoute>} />
            <Route path="/dashboard/prontuarios" element={<ProtectedRoute><MedicalRecordsPage /></ProtectedRoute>} />
            <Route path="/dashboard/tipos-atendimento" element={<ProtectedRoute><AppointmentTypesPage /></ProtectedRoute>} />
            <Route path="/dashboard/historico-atendimentos" element={<ProtectedRoute><AppointmentHistoryPage /></ProtectedRoute>} />
            <Route path="/dashboard/configuracoes" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/dashboard/perfil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/dashboard/financeiro" element={<ProtectedRoute><FinancialPage /></ProtectedRoute>} />
            <Route path="/agendar" element={<BookingPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
