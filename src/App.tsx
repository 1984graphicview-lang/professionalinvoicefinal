import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import InvoiceGenerator from "./pages/InvoiceGenerator";
import Dashboard from "./pages/Dashboard";
import BusinessProfile from "./pages/dashboard/BusinessProfile";
import ClientManagement from "./pages/dashboard/ClientManagement";
import ProductManagement from "./pages/dashboard/ProductManagement";
import InvoiceList from "./pages/dashboard/InvoiceList";
import AdminPanel from "./pages/dashboard/AdminPanel";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Install from "./pages/Install";
import NotFound from "./pages/NotFound";
import { LandingSettingsProvider } from "@/hooks/useLandingSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <LandingSettingsProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/invoice" element={<ProtectedRoute><InvoiceGenerator /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><BusinessProfile /></ProtectedRoute>} />
            <Route path="/dashboard/clients" element={<ProtectedRoute><ClientManagement /></ProtectedRoute>} />
            <Route path="/dashboard/products" element={<ProtectedRoute><ProductManagement /></ProtectedRoute>} />
            <Route path="/dashboard/invoices" element={<ProtectedRoute><InvoiceList /></ProtectedRoute>} />
            <Route path="/dashboard/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
            <Route path="/dashboard/*" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/install" element={<Install />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </LandingSettingsProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
